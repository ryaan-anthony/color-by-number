import SwiftUI
import Capacitor
import Photos

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        GameViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

class GameViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(SavePicturePlugin())
    }
}

/// Adds a PNG to the photo library. Asks only to add pictures, never to look at the ones already there.
@objc(SavePicturePlugin)
public class SavePicturePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "SavePicturePlugin"
    public let jsName = "SavePicture"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "save", returnType: CAPPluginReturnPromise)
    ]

    @objc func save(_ call: CAPPluginCall) {
        guard let text = call.getString("data"), let data = Data(base64Encoded: text) else {
            call.reject("No picture")
            return
        }
        let name = call.getString("name") ?? "picture.png"
        PHPhotoLibrary.requestAuthorization(for: .addOnly) { status in
            guard status == .authorized || status == .limited else {
                call.reject("Photos access is off", "DENIED")
                return
            }
            PHPhotoLibrary.shared().performChanges({
                let options = PHAssetResourceCreationOptions()
                options.originalFilename = name
                PHAssetCreationRequest.forAsset().addResource(with: .photo, data: data, options: options)
            }, completionHandler: { saved, error in
                if saved {
                    call.resolve()
                } else {
                    call.reject("The picture could not be saved", nil, error)
                }
            })
        }
    }
}
