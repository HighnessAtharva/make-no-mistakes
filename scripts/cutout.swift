// Cut the person out of an image with Apple Vision (macOS 14+) and write a PNG with transparency.
// Usage: swift scripts/cutout.swift <in.jpg> <out.png>
import AppKit
import CoreImage
import Vision

let args = CommandLine.arguments
guard args.count == 3, let img = NSImage(contentsOfFile: args[1]),
      let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
    FileHandle.standardError.write("usage: cutout <in> <out.png>\n".data(using: .utf8)!); exit(1)
}
let handler = VNImageRequestHandler(cgImage: cg)
let req = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([req])
guard let result = req.results?.first else { FileHandle.standardError.write("no subject\n".data(using: .utf8)!); exit(2) }
// keep only the largest instance (the streamer), not logos or game art
var best = result.allInstances.first!
var bestArea = 0
for inst in result.allInstances {
    let m = try result.generateScaledMaskForImage(forInstances: [inst], from: handler)
    let w = CVPixelBufferGetWidth(m), h = CVPixelBufferGetHeight(m)
    CVPixelBufferLockBaseAddress(m, .readOnly)
    let base = CVPixelBufferGetBaseAddress(m)!.assumingMemoryBound(to: Float32.self)
    let stride = CVPixelBufferGetBytesPerRow(m) / 4
    var area = 0
    for y in Swift.stride(from: 0, to: h, by: 4) { for x in Swift.stride(from: 0, to: w, by: 4) where base[y * stride + x] > 0.5 { area += 1 } }
    CVPixelBufferUnlockBaseAddress(m, .readOnly)
    if area > bestArea { bestArea = area; best = inst }
}
let out = try result.generateMaskedImage(ofInstances: [best], from: handler, croppedToInstancesExtent: true)
let ci = CIImage(cvPixelBuffer: out)
let ctx = CIContext()
let url = URL(fileURLWithPath: args[2])
try ctx.writePNGRepresentation(of: ci, to: url, format: .RGBA8, colorSpace: CGColorSpaceCreateDeviceRGB())
print("ok", args[2])
