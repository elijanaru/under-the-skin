import UIKit
import Capacitor
import PhotosUI
import UniformTypeIdentifiers

// Her own photo for the calendar cover (10 Dec 2026, her ask: the web picker stopped on "1 photo selected" with an Add
// button). Apple's photo picker with a limit of one returns the moment she taps a photo, and it needs no photo library
// permission (it runs outside the app; we only get the one picture she chose). Sent back as a fresh JPEG of at most 1600 px.
@objc(UTSPhotoPlugin)
public class UTSPhotoPlugin: CAPPlugin, CAPBridgedPlugin, PHPickerViewControllerDelegate, UIAdaptivePresentationControllerDelegate {
    public let identifier = "UTSPhotoPlugin"
    public let jsName = "UTSPhoto"
    public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "pick", returnType: CAPPluginReturnPromise)]
    private var pending: CAPPluginCall?
    @objc func pick(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard var vc = self.bridge?.viewController else { call.resolve([:]); return }
            while let top = vc.presentedViewController, !top.isBeingDismissed { vc = top } // present from whatever is on top, so it never fails silently
            self.pending?.resolve([:]); self.pending = nil // an older pick that never came back gives way to this one
            var cfg = PHPickerConfiguration()
            cfg.filter = .images; cfg.selectionLimit = 1; cfg.preferredAssetRepresentationMode = .current
            let p = PHPickerViewController(configuration: cfg); p.delegate = self
            p.presentationController?.delegate = self
            self.pending = call
            vc.present(p, animated: true)
        }
    }
    // swiped down without picking
    public func presentationControllerDidDismiss(_ presentationController: UIPresentationController) {
        pending?.resolve([:]); pending = nil
    }
    public func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
        picker.dismiss(animated: true)
        guard let call = pending else { return }; pending = nil
        guard let item = results.first?.itemProvider, item.hasItemConformingToTypeIdentifier(UTType.image.identifier) else { call.resolve([:]); return }
        // 10 Dec 2026 (security review): read a small copy straight from the file, never the full picture in memory
        // (a 200 MP photo would be ~800 MB). The thumbnail keeps the photo's own rotation and drops its metadata.
        item.loadFileRepresentation(forTypeIdentifier: UTType.image.identifier) { url, _ in
            guard let url = url, let src = CGImageSourceCreateWithURL(url as CFURL, nil) else { call.resolve([:]); return }
            // refuse anything over 100 MP before decoding: some formats (PNG, TIFF) can't be read at a smaller size
            if let pr = CGImageSourceCopyPropertiesAtIndex(src, 0, nil) as? [CFString: Any],
               let w = pr[kCGImagePropertyPixelWidth] as? Int, let h = pr[kCGImagePropertyPixelHeight] as? Int,
               w <= 0 || h <= 0 || w > 100_000_000 / h { call.resolve([:]); return } // division, so absurd sizes can't overflow
            let opts: [CFString: Any] = [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceCreateThumbnailWithTransform: true,
                                         kCGImageSourceThumbnailMaxPixelSize: 1600, kCGImageSourceShouldCacheImmediately: true]
            guard let cg = CGImageSourceCreateThumbnailAtIndex(src, 0, opts as CFDictionary),
                  let jpg = UIImage(cgImage: cg).jpegData(compressionQuality: 0.88) else { call.resolve([:]); return }
            call.resolve(["image": jpg.base64EncodedString()])
        }
    }
}
