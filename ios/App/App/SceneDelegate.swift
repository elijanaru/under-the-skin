import UIKit
import Capacitor
import StoreKit
import WidgetKit
import HealthKit
import LocalAuthentication

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = UTSBridgeViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }

    // Lock with Face ID (2 Dec 2026): while the lock is on, the opening picture covers the app whenever it is not in
    // front, so the app switcher never shows her cycle. It lifts as soon as the app is active again; the page itself
    // stays behind its own cover until Face ID says yes (js/app.js, lockAsk).
    private var privacyCover: UIView?
    func sceneWillResignActive(_ scene: UIScene) {
        guard UserDefaults.standard.bool(forKey: UTSLockPlugin.key), privacyCover == nil, let window = window else { return }
        let cover = UIStoryboard(name: "LaunchScreen", bundle: nil).instantiateInitialViewController()?.view ?? UIView()
        if cover.backgroundColor == nil { cover.backgroundColor = UIColor(red: 0.663, green: 0.502, blue: 0.604, alpha: 1) }
        cover.frame = window.bounds
        cover.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        window.addSubview(cover)
        privacyCover = cover
    }
    // when the app left the screen, on the iPhone's own running clock: it keeps counting while the phone sleeps and
    // doesn't move when someone changes the date, so "back within a minute" can't be faked
    // The length of each absence is worked out right when the app comes back, and the longest one is kept until the
    // page has read it (or she has passed Face ID), so opening and closing the app quickly can't shorten a long absence.
    func sceneDidEnterBackground(_ scene: UIScene) { UTSLockPlugin.leftAt = clock_gettime_nsec_np(CLOCK_MONOTONIC_RAW) }
    func sceneWillEnterForeground(_ scene: UIScene) {
        let now = clock_gettime_nsec_np(CLOCK_MONOTONIC_RAW), left = UTSLockPlugin.leftAt
        UTSLockPlugin.leftAt = 0
        if left > 0, now >= left { UTSLockPlugin.awayMs = max(UTSLockPlugin.awayMs, Double(now - left) / 1_000_000) }
    }
    func sceneDidBecomeActive(_ scene: UIScene) {
        guard let cover = privacyCover else { return }
        privacyCover = nil
        // a short beat first, so the page has drawn its own cover before this one lifts
        UIView.animate(withDuration: 0.18, delay: 0.25, options: [], animations: { cover.alpha = 0 }, completion: { _ in cover.removeFromSuperview() })
    }
}

// The page never rubber-bands past its top or bottom edge, so the background behind the app never shows.
class UTSBridgeViewController: CAPBridgeViewController {
    private var statusTap: NSObjectProtocol?
    override func viewDidLoad() {
        super.viewDidLoad()
        webView?.scrollView.bounces = false
        webView?.scrollView.alwaysBounceVertical = false
        // A tap on the status bar scrolls to the top in every iPhone app. Our pages scroll inside the web page, where the
        // iPhone can't reach, so the tap is handed to the page as a "statusTap" event (2 Dec 2026).
        statusTap = NotificationCenter.default.addObserver(forName: .capacitorStatusBarTapped, object: nil, queue: .main) { [weak self] _ in
            self?.bridge?.triggerJSEvent(eventName: "statusTap", target: "window")
        }
    }
    deinit { if let t = statusTap { NotificationCenter.default.removeObserver(t) } }
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(UTSStorePlugin())
        bridge?.registerPluginInstance(UTSWidgetPlugin())
        bridge?.registerPluginInstance(UTSHealthPlugin())
        bridge?.registerPluginInstance(UTSLockPlugin())
        bridge?.registerPluginInstance(UTSPowerPlugin())
        #if SCREEN_TIME
        bridge?.registerPluginInstance(UTSBlockPlugin())
        #endif
    }
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        webView?.scrollView.bounces = false
        webView?.scrollView.alwaysBounceVertical = false
    }
}

// The full version (one non-consumable in-app purchase) through StoreKit 2: buy, restore, check, and Apple's offer-code
// sheet for creator codes. A code redeemed in that sheet arrives as a normal transaction on Transaction.updates.
@objc(UTSStorePlugin)
public class UTSStorePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "UTSStorePlugin"
    public let jsName = "UTSStore"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isTestFlight", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "owned", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "buy", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "redeemCode", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "trialDay", returnType: CAPPluginReturnPromise),
    ]
    private var updates: Task<Void, Never>?

    override public func load() {
        updates = Task.detached { [weak self] in
            for await result in Transaction.updates {
                guard case .verified(let t) = result else { continue }
                await t.finish()
                if t.revocationDate == nil {
                    self?.notifyListeners("unlocked", data: ["productId": t.productID, "transactionId": String(t.id)], retainUntilConsumed: true)
                }
            }
        }
    }

    // The first day of her free month lives in the Keychain (security, 29 Nov 2026): it survives deleting and reinstalling
    // the app and can't be edited like app storage, so the 30 days can't be started again. Only the earliest day ever
    // seen is kept, and never a day after today.
    @objc func trialDay(_ call: CAPPluginCall) {
        let q: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: "uts.trial", kSecAttrAccount as String: "firstDay"]
        var found: AnyObject?
        var kept: String? = nil
        if SecItemCopyMatching(q.merging([kSecReturnData as String: true, kSecMatchLimit as String: kSecMatchLimitOne]) { $1 } as CFDictionary, &found) == errSecSuccess,
           let d = found as? Data, let v = String(data: d, encoding: .utf8), v.range(of: #"^\d{4}-\d{2}-\d{2}$"#, options: .regularExpression) != nil { kept = v }
        let f = DateFormatter(); f.calendar = Calendar(identifier: .gregorian); f.locale = Locale(identifier: "en_US_POSIX"); f.timeZone = .current; f.dateFormat = "yyyy-MM-dd"
        let today = f.string(from: Date())
        var given = call.getString("day") ?? today
        if given.range(of: #"^\d{4}-\d{2}-\d{2}$"#, options: .regularExpression) == nil || given > today { given = today }
        let best = kept.map { min($0, given) } ?? given
        if best != kept {
            let data = Data(best.utf8)
            if kept == nil {
                SecItemAdd(q.merging([kSecValueData as String: data, kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlock]) { $1 } as CFDictionary, nil)
            } else {
                SecItemUpdate(q as CFDictionary, [kSecValueData as String: data] as CFDictionary)
            }
        }
        // the latest day ever seen too, so moving the phone's clock back doesn't add free days
        let sq: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: "uts.trial", kSecAttrAccount as String: "lastDay"]
        var sf: AnyObject?
        var seen: String? = nil
        if SecItemCopyMatching(sq.merging([kSecReturnData as String: true, kSecMatchLimit as String: kSecMatchLimitOne]) { $1 } as CFDictionary, &sf) == errSecSuccess,
           let d = sf as? Data, let v = String(data: d, encoding: .utf8), v.range(of: #"^\d{4}-\d{2}-\d{2}$"#, options: .regularExpression) != nil { seen = v }
        let latest = seen.map { max($0, today) } ?? today
        if latest != seen {
            let data = Data(latest.utf8)
            if seen == nil { SecItemAdd(sq.merging([kSecValueData as String: data, kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlock]) { $1 } as CFDictionary, nil) }
            else { SecItemUpdate(sq as CFDictionary, [kSecValueData as String: data] as CFDictionary) }
        }
        call.resolve(["day": best, "seen": latest])
    }

    // TestFlight and Xcode builds carry a sandbox receipt; App Store builds don't.
    @objc func isTestFlight(_ call: CAPPluginCall) {
        #if DEBUG
        call.resolve(["value": true])
        #else
        call.resolve(["value": Bundle.main.appStoreReceiptURL?.lastPathComponent == "sandboxReceipt"])
        #endif
    }

    private func entitlement(_ id: String) async -> Transaction? {
        for await result in Transaction.currentEntitlements {
            if case .verified(let t) = result, t.productID == id, t.revocationDate == nil { return t }
        }
        return nil
    }

    @objc func owned(_ call: CAPPluginCall) {
        let id = call.getString("productId") ?? ""
        Task {
            if let t = await entitlement(id) { call.resolve(["owned": true, "transactionId": String(t.id)]) }
            else { call.resolve(["owned": false]) }
        }
    }

    @objc func buy(_ call: CAPPluginCall) {
        let id = call.getString("productId") ?? ""
        Task {
            do {
                guard let product = try await Product.products(for: [id]).first else { return call.reject("not found", "notfound") }
                switch try await product.purchase() {
                case .success(let v):
                    guard case .verified(let t) = v else { return call.reject("unverified", "unverified") }
                    await t.finish()
                    call.resolve(["transactionId": String(t.id)])
                case .userCancelled: call.reject("cancelled", "cancelled")
                case .pending: call.reject("pending", "pending")
                @unknown default: call.reject("unknown", "unknown")
                }
            } catch { call.reject(error.localizedDescription, "failed") }
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        let id = call.getString("productId") ?? ""
        Task {
            try? await AppStore.sync()
            if let t = await entitlement(id) { call.resolve(["owned": true, "transactionId": String(t.id)]) }
            else { call.resolve(["owned": false]) }
        }
    }

    // Underskin's page in the iPhone Settings app (notifications, location), for a permission she said no to earlier
    @objc func openSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
            call.resolve()
        }
    }

    @objc func redeemCode(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if #available(iOS 16.0, *), let scene = self.bridge?.viewController?.view.window?.windowScene {
                Task { @MainActor in
                    do { try await AppStore.presentOfferCodeRedeemSheet(in: scene); call.resolve() }
                    catch { call.reject(error.localizedDescription, "failed") }
                }
            } else {
                SKPaymentQueue.default().presentCodeRedemptionSheet()
                call.resolve()
            }
        }
    }
}


// Home screen widget (28 Nov 2026): the app hands over the next 14 days as JSON, already in her language; the widget
// (DayWidget target) reads it from the shared app group and switches day at midnight.
@objc(UTSWidgetPlugin)
public class UTSWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "UTSWidgetPlugin"
    public let jsName = "UTSWidget"
    public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise)]
    @objc func set(_ call: CAPPluginCall) {
        let json = call.getString("json") ?? ""
        UserDefaults(suiteName: "group.com.elijanaru.undertheskin")?.set(json, forKey: "uts.widget")
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }
}

// Apple Health (28 Nov 2026): read-only. Her period days from Health (menstrual flow samples), so the app knows her
// rhythm from day one. Nothing is written to Health and nothing leaves the phone from here.
@objc(UTSHealthPlugin)
public class UTSHealthPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "UTSHealthPlugin"
    public let jsName = "UTSHealth"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "available", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "periods", returnType: CAPPluginReturnPromise),
    ]
    private let store = HKHealthStore()
    @objc func available(_ call: CAPPluginCall) { call.resolve(["ok": HKHealthStore.isHealthDataAvailable()]) }
    @objc func periods(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable(), let type = HKObjectType.categoryType(forIdentifier: .menstrualFlow) else { call.reject("unavailable"); return }
        let days = call.getInt("days") ?? 730
        store.requestAuthorization(toShare: nil, read: [type]) { [weak self] _, error in
            if let error = error { call.reject(error.localizedDescription); return }
            let start = Calendar.current.date(byAdding: .day, value: -days, to: Date())
            let pred = HKQuery.predicateForSamples(withStart: start, end: Date(), options: [])
            let q = HKSampleQuery(sampleType: type, predicate: pred, limit: HKObjectQueryNoLimit,
                                  sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: true)]) { _, samples, error in
                if let error = error { call.reject(error.localizedDescription); return }
                let f = DateFormatter(); f.calendar = Calendar(identifier: .gregorian); f.locale = Locale(identifier: "en_US_POSIX"); f.timeZone = .current; f.dateFormat = "yyyy-MM-dd"
                // raw values of the flow category: 1 unspecified, 2 light, 3 medium, 4 heavy, 5 none
                let names = [1: "medium", 2: "light", 3: "medium", 4: "heavy"]
                var out: [[String: String]] = []
                for s in (samples as? [HKCategorySample]) ?? [] {
                    guard let flow = names[s.value] else { continue }
                    out.append(["d": f.string(from: s.startDate), "flow": flow])
                }
                call.resolve(["days": out])
            }
            self?.store.execute(q)
        }
    }
}

// Lock with Face ID (2 Dec 2026): the iPhone checks that it is her (Face ID or Touch ID, with the iPhone's own code as
// the fallback so she is never locked out) and only tells the app yes or no. Nothing about her face or code reaches the
// app. "set" remembers whether the lock is on, for the cover in the app switcher (SceneDelegate above).
@objc(UTSLockPlugin)
public class UTSLockPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "UTSLockPlugin"
    public let jsName = "UTSLock"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "available", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "unlock", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "away", returnType: CAPPluginReturnPromise),
    ]
    static let key = "uts.lock"
    static var leftAt: UInt64 = 0
    static var awayMs: Double = -1

    // how long the app was off the screen, in milliseconds (the longest absence since the page last asked); -1 when
    // that is not known, and then the page asks for Face ID. Read once.
    @objc func away(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let ms = UTSLockPlugin.awayMs
            UTSLockPlugin.awayMs = -1
            call.resolve(["ms": ms])
        }
    }

    @objc func available(_ call: CAPPluginCall) {
        let ctx = LAContext()
        guard ctx.canEvaluatePolicy(.deviceOwnerAuthentication, error: nil) else { call.resolve(["kind": "none"]); return }
        var kind = "code"
        if ctx.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: nil) {
            if ctx.biometryType == .faceID { kind = "face" } else if ctx.biometryType == .touchID { kind = "touch" }
        }
        call.resolve(["kind": kind])
    }

    @objc func unlock(_ call: CAPPluginCall) {
        let ctx = LAContext()
        var err: NSError?
        guard ctx.canEvaluatePolicy(.deviceOwnerAuthentication, error: &err) else {
            // no passcode on this iPhone at all: there is nothing to check her against
            call.resolve(["ok": false, "none": err?.code == LAError.passcodeNotSet.rawValue])
            return
        }
        let reason = call.getString("reason") ?? "Open Underskin"
        ctx.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: reason) { ok, _ in
            DispatchQueue.main.async {
                if ok { UTSLockPlugin.leftAt = 0; UTSLockPlugin.awayMs = -1 }
                call.resolve(["ok": ok])
            }
        }
    }

    @objc func set(_ call: CAPPluginCall) {
        UserDefaults.standard.set(call.getBool("on") ?? false, forKey: UTSLockPlugin.key)
        call.resolve()
    }
}

// Low Power Mode (2 Dec 2026): the page asks once and hears about every change, so the moving pictures can rest.
@objc(UTSPowerPlugin)
public class UTSPowerPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "UTSPowerPlugin"
    public let jsName = "UTSPower"
    public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "get", returnType: CAPPluginReturnPromise)]
    private var watch: NSObjectProtocol?
    override public func load() {
        watch = NotificationCenter.default.addObserver(forName: .NSProcessInfoPowerStateDidChange, object: nil, queue: .main) { [weak self] _ in
            self?.notifyListeners("power", data: ["low": ProcessInfo.processInfo.isLowPowerModeEnabled])
        }
    }
    deinit { if let w = watch { NotificationCenter.default.removeObserver(w) } }
    @objc func get(_ call: CAPPluginCall) { call.resolve(["low": ProcessInfo.processInfo.isLowPowerModeEnabled]) }
}
