import UIKit
import Capacitor
import StoreKit
import WidgetKit
import HealthKit
import CoreMotion
import Vision
import CoreImage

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
}

// The page never rubber-bands past its top or bottom edge, so the background behind the app never shows.
class UTSBridgeViewController: CAPBridgeViewController {
    private var dialogs: UTSDialogs? // held here: a web view only keeps its UI delegate weakly
    private var statusTap: NSObjectProtocol?
    private var keyboardGone: NSObjectProtocol?
    // The page never zooms and never stays pushed aside (3 Dec 2026: "it zoomed in and the arrows were gone, the app moves
    // in a certain direction"). The iPhone zooms into small text fields and moves the page for the keyboard; when the
    // keyboard closes it sometimes leaves the page where it was. Pinching is off and the page is put back in place.
    private func settlePage(animated: Bool) {
        guard let sv = webView?.scrollView else { return }
        sv.pinchGestureRecognizer?.isEnabled = false
        if sv.zoomScale != 1 && sv.minimumZoomScale <= 1 && sv.maximumZoomScale >= 1 { sv.setZoomScale(1, animated: animated) }
        if sv.contentOffset != .zero && sv.contentSize.height <= sv.bounds.height + 1 { sv.setContentOffset(.zero, animated: animated) }
        else if sv.contentOffset.x != 0 { sv.setContentOffset(CGPoint(x: 0, y: sv.contentOffset.y), animated: animated) } // sideways is never a real position
    }
    override func viewDidLoad() {
        super.viewDidLoad()
        webView?.scrollView.bounces = false
        webView?.scrollView.alwaysBounceVertical = false
        webView?.scrollView.pinchGestureRecognizer?.isEnabled = false
        if let web = webView { dialogs = UTSDialogs(inner: web.uiDelegate); web.uiDelegate = dialogs }
        // On an iPad our iPhone app opens in a window whose three little window buttons sit in the top left corner, right on
        // top of our back arrow (11 Dec 2026, App Review). A little more room at the top moves every page below them.
        if UIDevice.current.model.hasPrefix("iPad") { additionalSafeAreaInsets.top = 26 }
        keyboardGone = NotificationCenter.default.addObserver(forName: UIResponder.keyboardDidHideNotification, object: nil, queue: .main) { [weak self] _ in
            self?.settlePage(animated: true)
        }
        // A tap on the status bar scrolls to the top in every iPhone app. Our pages scroll inside the web page, where the
        // iPhone can't reach, so the tap is handed to the page as a "statusTap" event (2 Dec 2026).
        statusTap = NotificationCenter.default.addObserver(forName: .capacitorStatusBarTapped, object: nil, queue: .main) { [weak self] _ in
            self?.bridge?.triggerJSEvent(eventName: "statusTap", target: "window")
        }
    }
    deinit {
        if let t = statusTap { NotificationCenter.default.removeObserver(t) }
        if let k = keyboardGone { NotificationCenter.default.removeObserver(k) }
    }
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(UTSStorePlugin())
        bridge?.registerPluginInstance(UTSWidgetPlugin())
        bridge?.registerPluginInstance(UTSHealthPlugin())
        bridge?.registerPluginInstance(UTSPowerPlugin())
        bridge?.registerPluginInstance(UTSMotionPlugin())
        bridge?.registerPluginInstance(UTSNavPlugin())
        bridge?.registerPluginInstance(UTSDepthPlugin())
        bridge?.registerPluginInstance(UTSPhotoPlugin())
        #if SCREEN_TIME
        bridge?.registerPluginInstance(UTSBlockPlugin())
        #endif
    }
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        webView?.scrollView.bounces = false
        webView?.scrollView.alwaysBounceVertical = false
        settlePage(animated: false)
    }
}

// Capacitor's own pop-ups for window.alert/confirm/prompt have "Ok" and "Cancel" written in English (15 Dec 2026, her rule:
// no English anywhere). These show the same pop-ups with the buttons in the app's language, read from the page's <html lang>.
// Everything else the web view asks its UI delegate still goes to Capacitor's handler.
final class UTSDialogs: NSObject, WKUIDelegate {
    private weak var inner: WKUIDelegate?
    init(inner: WKUIDelegate?) { self.inner = inner }
    override func responds(to aSelector: Selector!) -> Bool { super.responds(to: aSelector) || (inner?.responds(to: aSelector) ?? false) }
    override func forwardingTarget(for aSelector: Selector!) -> Any? { inner?.responds(to: aSelector) == true ? inner : nil }
    private static let words: [String: (ok: String, cancel: String)] = ["de": ("OK", "Abbrechen"), "es": ("Aceptar", "Cancelar"), "ko": ("확인", "취소"), "ro": ("OK", "Anulează")]
    // 17 Dec 2026 (security review): the language is never asked from the page here. The page is frozen while its
    // alert/confirm/prompt waits, so asking it could hang the app. The app hands its language over beforehand (UTSWidget.set);
    // until then the phone's own language is used, which is also what the app follows by default.
    private func words(_ web: WKWebView, _ done: @escaping ((ok: String, cancel: String)) -> Void) {
        let l = UserDefaults.standard.string(forKey: "uts.uiLang") ?? String((Locale.preferredLanguages.first ?? "en").prefix(2))
        done(Self.words[l] ?? ("OK", "Cancel"))
    }
    private func show(_ a: UIAlertController, on web: WKWebView, orElse fallback: () -> Void) {
        var top = web.window?.rootViewController
        while let p = top?.presentedViewController { top = p }
        guard let vc = top, !vc.isBeingDismissed, !vc.isBeingPresented else { fallback(); return } // never leave the page waiting
        vc.present(a, animated: true)
    }
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        words(webView) { w in
            let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: w.ok, style: .default) { _ in completionHandler() })
            self.show(a, on: webView) { completionHandler() }
        }
    }
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        words(webView) { w in
            let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: w.cancel, style: .cancel) { _ in completionHandler(false) })
            a.addAction(UIAlertAction(title: w.ok, style: .default) { _ in completionHandler(true) })
            self.show(a, on: webView) { completionHandler(false) }
        }
    }
    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        words(webView) { w in
            let a = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
            a.addTextField { $0.text = defaultText }
            a.addAction(UIAlertAction(title: w.cancel, style: .cancel) { _ in completionHandler(nil) })
            a.addAction(UIAlertAction(title: w.ok, style: .default) { _ in completionHandler(a.textFields?.first?.text) })
            self.show(a, on: webView) { completionHandler(nil) }
        }
    }
}

// The plans (a yearly and a monthly auto-renewable subscription, plus the old one-time unlock) through StoreKit 2: buy,
// restore, check, and Apple's offer-code sheet for creator codes. A code redeemed in that sheet arrives as a normal
// transaction on Transaction.updates. currentEntitlements only lists a subscription while it is running.
@objc(UTSStorePlugin)
public class UTSStorePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "UTSStorePlugin"
    public let jsName = "UTSStore"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isTestFlight", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "owned", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "buy", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "price", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "redeemCode", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "trialDay", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "review", returnType: CAPPluginReturnPromise),
    ]
    private var updates: Task<Void, Never>?

    override public func load() {
        updates = Task.detached { [weak self] in
            for await result in Transaction.updates {
                guard case .verified(let t) = result else { continue }
                await t.finish()
                // a refunded or ended plan never unlocks again
                if t.revocationDate == nil, (t.expirationDate.map { $0 > Date() } ?? true) {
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
        let f = DateFormatter(); f.calendar = Calendar(identifier: .gregorian); f.locale = Locale(identifier: "en_US_POSIX"); f.timeZone = .current; f.dateFormat = "yyyy-MM-dd"
        let real: (String) -> Bool = { v in v.range(of: #"^\d{4}-\d{2}-\d{2}$"#, options: .regularExpression) != nil && f.date(from: v).map { f.string(from: $0) } == v } // a day that exists
        var found: AnyObject?
        var kept: String? = nil
        if SecItemCopyMatching(q.merging([kSecReturnData as String: true, kSecMatchLimit as String: kSecMatchLimitOne]) { $1 } as CFDictionary, &found) == errSecSuccess,
           let d = found as? Data, let v = String(data: d, encoding: .utf8), real(v) { kept = v }
        let today = f.string(from: Date())
        var given = call.getString("day") ?? today
        if !real(given) || given > today { given = today }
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

    // the day Apple first sold this item to her Apple account (yyyy-MM-dd, her time zone): for the €0 "30-Day Trial" this is
    // the first day of her free month on every device and after any reinstall
    private func dayOf(_ t: Transaction) -> String {
        let f = DateFormatter(); f.calendar = Calendar(identifier: .gregorian); f.locale = Locale(identifier: "en_US_POSIX"); f.timeZone = .current; f.dateFormat = "yyyy-MM-dd"
        return f.string(from: t.originalPurchaseDate)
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
            if let t = await entitlement(id) { call.resolve(["owned": true, "transactionId": String(t.id), "day": dayOf(t)]) }
            else { call.resolve(["owned": false]) }
        }
    }

    // the price as the App Store shows it in her country and currency (for the pages that name it)
    @objc func price(_ call: CAPPluginCall) {
        let id = call.getString("productId") ?? ""
        Task {
            guard let product = try? await Product.products(for: [id]).first else { return call.resolve([:]) }
            call.resolve(["price": product.displayPrice, "currency": product.priceFormatStyle.currencyCode, "amount": NSDecimalNumber(decimal: product.price).doubleValue])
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
                    call.resolve(["transactionId": String(t.id), "day": dayOf(t)])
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

    // Apple's own star rating sheet (day 28 of her free month). Apple decides if it shows (at most 3 times a year).
    @objc func review(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let scene = UIApplication.shared.connectedScenes.first(where: { $0.activationState == .foregroundActive }) as? UIWindowScene {
                if #available(iOS 16.0, *) { AppStore.requestReview(in: scene) } else { SKStoreReviewController.requestReview(in: scene) }
            }
            call.resolve()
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
        if let l = call.getString("lang"), ["en", "de", "es", "ko", "ro"].contains(l) { UserDefaults.standard.set(l, forKey: "uts.uiLang") } // for the pop-up buttons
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
        CAPPluginMethod(name: "daily", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "hourly", returnType: CAPPluginReturnPromise),
    ]
    private let store = HKHealthStore()
    // 14 Dec 2026 (her ask): one Apple Health sheet asks for everything the app reads, once, so she never gets a second ask later
    static var allRead: Set<HKObjectType> {
        var r = Set<HKObjectType>()
        let q: [HKQuantityTypeIdentifier] = [.stepCount, .distanceWalkingRunning, .restingHeartRate, .heartRateVariabilitySDNN, .basalBodyTemperature]
        for i in q { if let t = HKObjectType.quantityType(forIdentifier: i) { r.insert(t) } }
        if #available(iOS 16.0, *), let t = HKObjectType.quantityType(forIdentifier: .appleSleepingWristTemperature) { r.insert(t) }
        let c: [HKCategoryTypeIdentifier] = [.menstrualFlow, .ovulationTestResult, .sleepAnalysis]
        for i in c { if let t = HKObjectType.categoryType(forIdentifier: i) { r.insert(t) } }
        return r
    }
    @objc func available(_ call: CAPPluginCall) { call.resolve(["ok": HKHealthStore.isHealthDataAvailable()]) }
    @objc func periods(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable(), let type = HKObjectType.categoryType(forIdentifier: .menstrualFlow) else { call.reject("unavailable"); return }
        let days = call.getInt("days") ?? 730
        store.requestAuthorization(toShare: nil, read: UTSHealthPlugin.allRead.union([type])) { [weak self] _, error in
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

// Hormone score (6 Dec 2026): per-day sleep hours, steps, resting heart rate, HRV and wrist temperature, read-only.
// Sleep counts the night that ended on that morning; overlapping iPhone and Watch samples are merged, never double counted.
final class HKDayBox {
    private var out: [String: [String: Double]] = [:]
    private let lock = NSLock()
    func set(_ d: String, _ k: String, _ v: Double) { lock.lock(); out[d, default: [:]][k] = v; lock.unlock() }
    func list() -> [[String: Any]] { lock.lock(); defer { lock.unlock() }; return out.map { (d, v) in var r: [String: Any] = ["d": d]; for (k, x) in v { r[k] = x }; return r } }
}
extension UTSHealthPlugin {
    @objc func daily(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else { call.reject("unavailable"); return }
        let days = min(max(call.getInt("days") ?? 60, 1), 400) // 400 for the Steps year view (10 Dec 2026)
        var qty: [(String, HKQuantityTypeIdentifier, HKStatisticsOptions, HKUnit)] = [
            ("st", .stepCount, .cumulativeSum, .count()),
            ("km", .distanceWalkingRunning, .cumulativeSum, .meterUnit(with: .kilo)),
            ("rhr", .restingHeartRate, .discreteAverage, HKUnit.count().unitDivided(by: .minute())),
            ("hrv", .heartRateVariabilitySDNN, .discreteAverage, .secondUnit(with: .milli)),
        ]
        // Temperatures (11 Dec 2026, egg release confirmed by temperature): read sample by sample so each one lands on the
        // morning she woke up (a night that starts before midnight must not fall on the day before), kept to 0.01 °C.
        // "wt" = Apple Watch sleeping wrist temperature (Series 8 and later, Ultra), "bbt" = a thermometer reading saved in Health,
        // "lh" = an ovulation (LH) test saved in Health: 1 = positive surge, 0 = negative.
        var temps: [(String, HKQuantityTypeIdentifier, Bool)] = [("bbt", .basalBodyTemperature, false)]
        if #available(iOS 16.0, *) { temps.append(("wt", .appleSleepingWristTemperature, true)) }
        var read = Set<HKObjectType>(qty.compactMap { HKObjectType.quantityType(forIdentifier: $0.1) })
        for t in temps { if let ty = HKObjectType.quantityType(forIdentifier: t.1) { read.insert(ty) } }
        if let lh = HKObjectType.categoryType(forIdentifier: .ovulationTestResult) { read.insert(lh) }
        if let sleep = HKObjectType.categoryType(forIdentifier: .sleepAnalysis) { read.insert(sleep) }
        store.requestAuthorization(toShare: nil, read: read.union(UTSHealthPlugin.allRead)) { [weak self] _, error in
            guard let self = self else { return }
            if let error = error { call.reject(error.localizedDescription); return }
            let cal = Calendar.current, end = Date(), startDay = cal.startOfDay(for: cal.date(byAdding: .day, value: -days, to: end)!)
            let f = DateFormatter(); f.calendar = Calendar(identifier: .gregorian); f.locale = Locale(identifier: "en_US_POSIX"); f.timeZone = .current; f.dateFormat = "yyyy-MM-dd"
            let box = HKDayBox()
            let group = DispatchGroup()
            for (key, id, opt, unit) in qty {
                guard let type = HKQuantityType.quantityType(forIdentifier: id) else { continue }
                group.enter()
                let q = HKStatisticsCollectionQuery(quantityType: type, quantitySamplePredicate: HKQuery.predicateForSamples(withStart: startDay, end: end, options: []),
                                                    options: opt, anchorDate: startDay, intervalComponents: DateComponents(day: 1))
                q.initialResultsHandler = { _, res, _ in
                    res?.enumerateStatistics(from: startDay, to: end) { st, _ in
                        let v = (opt == .cumulativeSum ? st.sumQuantity() : st.averageQuantity())?.doubleValue(for: unit)
                        if let v = v { box.set(f.string(from: st.startDate), key, (v * 10).rounded() / 10) }
                    }
                    group.leave()
                }
                self.store.execute(q)
            }
            for (key, id, byEnd) in temps {
                guard let type = HKQuantityType.quantityType(forIdentifier: id) else { continue }
                group.enter()
                let q = HKSampleQuery(sampleType: type, predicate: HKQuery.predicateForSamples(withStart: startDay, end: end, options: []),
                                      limit: HKObjectQueryNoLimit, sortDescriptors: nil) { _, samples, _ in
                    var sum: [String: (Double, Int)] = [:]
                    for s in (samples as? [HKQuantitySample]) ?? [] {
                        let d = f.string(from: byEnd ? s.endDate : s.startDate), v = s.quantity.doubleValue(for: .degreeCelsius())
                        let o = sum[d] ?? (0, 0); sum[d] = (o.0 + v, o.1 + 1)
                    }
                    for (d, (t, n)) in sum where n > 0 { box.set(d, key, (t / Double(n) * 100).rounded() / 100) }
                    group.leave()
                }
                self.store.execute(q)
            }
            if let lhType = HKObjectType.categoryType(forIdentifier: .ovulationTestResult) {
                group.enter()
                let q = HKSampleQuery(sampleType: lhType, predicate: HKQuery.predicateForSamples(withStart: startDay, end: end, options: []),
                                      limit: HKObjectQueryNoLimit, sortDescriptors: nil) { _, samples, _ in
                    var byDay: [String: Double] = [:]
                    for s in (samples as? [HKCategorySample]) ?? [] {
                        let d = f.string(from: s.startDate)
                        if s.value == HKCategoryValueOvulationTestResult.luteinizingHormoneSurge.rawValue { byDay[d] = 1 }
                        else if s.value == HKCategoryValueOvulationTestResult.negative.rawValue, byDay[d] == nil { byDay[d] = 0 }
                    }
                    for (d, v) in byDay { box.set(d, "lh", v) }
                    group.leave()
                }
                self.store.execute(q)
            }
            if let sleep = HKObjectType.categoryType(forIdentifier: .sleepAnalysis) {
                group.enter()
                let q = HKSampleQuery(sampleType: sleep, predicate: HKQuery.predicateForSamples(withStart: cal.date(byAdding: .hour, value: -12, to: startDay), end: end, options: []),
                                      limit: HKObjectQueryNoLimit, sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: true)]) { _, samples, _ in
                    // asleep only (in bed = 0 and awake = 2 are left out), merged across sources
                    let asleep = ((samples as? [HKCategorySample]) ?? []).filter { $0.value != 0 && $0.value != 2 }.map { ($0.startDate, $0.endDate) }.sorted { $0.0 < $1.0 }
                    var merged: [(Date, Date)] = []
                    for iv in asleep { if let last = merged.last, iv.0 <= last.1 { merged[merged.count - 1].1 = max(last.1, iv.1) } else { merged.append(iv) } }
                    var byDay: [String: Double] = [:]
                    for (a, b) in merged { byDay[f.string(from: b), default: 0] += b.timeIntervalSince(a) / 3600 } // the morning she woke up
                    for (d, h) in byDay where h >= 1 { box.set(d, "sl", (h * 2).rounded() / 2) }
                    group.leave()
                }
                self.store.execute(q)
            }
            group.notify(queue: .main) { call.resolve(["days": box.list()]) }
        }
    }
    // Steps page (10 Dec 2026): today's steps hour by hour, read-only, for the little bar chart.
    @objc func hourly(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable(), let type = HKQuantityType.quantityType(forIdentifier: .stepCount) else { call.reject("unavailable"); return }
        let cal = Calendar.current, start = cal.startOfDay(for: Date()), end = Date()
        let q = HKStatisticsCollectionQuery(quantityType: type, quantitySamplePredicate: HKQuery.predicateForSamples(withStart: start, end: end, options: []),
                                            options: .cumulativeSum, anchorDate: start, intervalComponents: DateComponents(hour: 1))
        q.initialResultsHandler = { _, res, _ in
            var hours = [Int](repeating: 0, count: 24)
            res?.enumerateStatistics(from: start, to: end) { st, _ in
                let h = cal.component(.hour, from: st.startDate)
                if h >= 0 && h < 24, let v = st.sumQuantity()?.doubleValue(for: .count()) { hours[h] = Int(v.rounded()) }
            }
            DispatchQueue.main.async { call.resolve(["h": hours]) }
        }
        store.execute(q)
    }
}

// Low Power Mode (2 Dec 2026): the page asks once and hears about every change, so the moving pictures can rest.
// The phone's tilt for Home's 3D pond (6 Dec 2026, her ask: "when I turn my phone the background should move").
// The web's motion permission never shows inside the app, so the native motion sensor sends the direction of gravity
// about 30 times a second, only while the lotus is on screen. Reading the phone's angle needs no permission prompt.
@objc(UTSMotionPlugin)
public class UTSMotionPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "UTSMotionPlugin"
    public let jsName = "UTSMotion"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise)
    ]
    private let motion = CMMotionManager()
    @objc func start(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard self.motion.isDeviceMotionAvailable else { call.resolve(["ok": false]); return }
            if !self.motion.isDeviceMotionActive {
                self.motion.deviceMotionUpdateInterval = 1.0 / 30.0
                self.motion.startDeviceMotionUpdates(to: .main) { [weak self] m, _ in
                    guard let g = m?.gravity else { return }
                    self?.notifyListeners("tilt", data: ["x": g.x, "y": g.y, "z": g.z])
                }
            }
            call.resolve(["ok": true])
        }
    }
    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.motion.stopDeviceMotionUpdates(); call.resolve() }
    }
}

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

// Apple's own top-bar buttons (8 Dec 2026, her ask: "use system buttons from Apple, don't make these buttons yourself").
// The page says which round buttons its top bar has (an SF Symbol, a label and the centre of each, in page points with the
// page at its top) and whether anything covers them; real UIButtons are laid over the web view there, Liquid Glass on
// iOS 26 and a white filled circle before that. A tap is sent back as "tap" with the button's id, and the page presses
// its own (invisible) button, so every action stays in one place.
@objc(UTSNavPlugin)
public class UTSNavPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "UTSNavPlugin"
    public let jsName = "UTSNav"
    public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise)]
    private var buttons: [String: UIButton] = [:]
    private static let size: CGFloat = 44 // Apple's tap target for bar buttons
    private static let symbols: Set<String> = ["chevron.backward", "line.3.horizontal", "photo.on.rectangle", "paintpalette", "xmark", "ellipsis"]

    @objc func set(_ call: CAPPluginCall) {
        let items = call.getArray("items", JSObject.self) ?? []
        let shown = call.getBool("shown") ?? true
        let light = call.getString("tone") == "light"
        DispatchQueue.main.async { [weak self] in
            guard let self = self, let host = self.bridge?.viewController?.view, let web = self.bridge?.webView else { call.reject("no view"); return }
            var keep = Set<String>()
            for it in items.prefix(4) {
                guard let id = it["id"] as? String, id.count <= 4,
                      let sym = it["sym"] as? String, UTSNavPlugin.symbols.contains(sym),
                      let x = (it["x"] as? NSNumber)?.doubleValue, let y = (it["y"] as? NSNumber)?.doubleValue,
                      x.isFinite, y.isFinite, x >= 0, y >= 0, x <= 2000, y <= 400 else { continue }
                let b = self.buttons[id] ?? self.make(id, in: host)
                self.style(b, symbol: sym, light: light)
                b.accessibilityLabel = String((it["label"] as? String ?? "").prefix(40))
                b.isEnabled = !((it["off"] as? Bool) ?? false)
                let c = web.convert(CGPoint(x: x, y: y), to: host), s = UTSNavPlugin.size
                b.frame = CGRect(x: c.x - s / 2, y: c.y - s / 2, width: s, height: s)
                host.bringSubviewToFront(b)
                keep.insert(id)
            }
            for (id, b) in self.buttons where !keep.contains(id) { b.removeFromSuperview(); self.buttons[id] = nil }
            let show = shown && !keep.isEmpty
            for b in self.buttons.values {
                b.isUserInteractionEnabled = show
                if b.alpha != (show ? 1 : 0) { UIView.animate(withDuration: show ? 0.18 : 0.12) { b.alpha = show ? 1 : 0 } }
            }
            call.resolve()
        }
    }

    private func make(_ id: String, in host: UIView) -> UIButton {
        let b = UIButton(type: .system)
        b.alpha = 0
        b.addAction(UIAction { [weak self] _ in self?.notifyListeners("tap", data: ["id": id]) }, for: .primaryActionTriggered)
        host.addSubview(b)
        buttons[id] = b
        return b
    }

    private func style(_ b: UIButton, symbol: String, light: Bool) {
        // the glyph is Apple's own label colour (white over a dark picture, when the page says so), like a navigation bar button
        let ink = light ? UIColor.white : UIColor.label
        var c: UIButton.Configuration
        if #available(iOS 26.0, *) {
            c = .glass()
        } else {
            c = .filled()
            c.baseBackgroundColor = light ? UIColor.white.withAlphaComponent(0.22) : UIColor.white.withAlphaComponent(0.9)
        }
        c.cornerStyle = .capsule
        c.baseForegroundColor = ink
        c.image = UIImage(systemName: symbol, withConfiguration: UIImage.SymbolConfiguration(pointSize: 17, weight: .semibold))
        c.contentInsets = .zero
        b.configuration = c
    }
}

// Depth effect for her calendar cover (9 Dec 2026, her ask: "like Apple when changing background"). Apple's own subject
// lift (Vision, iOS 17+) cuts the person, flower or pet out of her photo on the phone itself; the page lays that cut-out
// over the big date so it stands in front of the number. Nothing leaves the phone. Returns no image when there is no subject.
@objc(UTSDepthPlugin)
public class UTSDepthPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "UTSDepthPlugin"
    public let jsName = "UTSDepth"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "available", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cutout", returnType: CAPPluginReturnPromise)]
    @objc func available(_ call: CAPPluginCall) {
        if #available(iOS 17.0, *) { call.resolve(["ok": true]) } else { call.resolve(["ok": false]) }
    }
    @objc func cutout(_ call: CAPPluginCall) {
        guard #available(iOS 17.0, *) else { call.resolve([:]); return }
        // a plain base64 JPEG of a sane size only (the page sends its own re-drawn copy, at most 1600 px)
        guard let b64 = call.getString("image"), b64.count < 6_000_000, let data = Data(base64Encoded: b64),
              let isrc = CGImageSourceCreateWithData(data as CFData, nil),
              let props = CGImageSourceCopyPropertiesAtIndex(isrc, 0, nil) as? [CFString: Any],
              let pw = props[kCGImagePropertyPixelWidth] as? Int, let ph = props[kCGImagePropertyPixelHeight] as? Int,
              pw > 0, ph > 0, pw * ph <= 4_200_000, // a tiny file can still decode to a giant picture: at most ~4 MP (the page sends 1600 px)
              let src = UIImage(data: data), let cg = src.cgImage else { call.reject("bad image"); return }
        DispatchQueue.global(qos: .userInitiated).async {
            let handler = VNImageRequestHandler(cgImage: cg, orientation: .up, options: [:])
            let req = VNGenerateForegroundInstanceMaskRequest()
            do {
                try handler.perform([req])
                guard let res = req.results?.first, !res.allInstances.isEmpty else { call.resolve([:]); return }
                let buf = try res.generateMaskedImage(ofInstances: res.allInstances, from: handler, croppedToInstancesExtent: false)
                let ci = CIImage(cvPixelBuffer: buf), ctx = CIContext()
                guard let out = ctx.createCGImage(ci, from: ci.extent), let png = UIImage(cgImage: out).pngData() else { call.resolve([:]); return }
                call.resolve(["image": png.base64EncodedString(), "w": out.width, "h": out.height])
            } catch { call.resolve([:]) }
        }
    }
}

