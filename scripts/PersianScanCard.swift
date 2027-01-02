// From the website checkout on macOS, run swift scripts/PersianScanCard.swift
// This typesets the Open Graph card. The icon and invitation are the product page assets.
import AppKit
import CoreText
import ImageIO
import UniformTypeIdentifiers

let dir = URL(fileURLWithPath: "public/apps/persian-scan", isDirectory: true)
let sRGB = CGColorSpace(name: CGColorSpace.sRGB)!
let ctx = CGContext(
    data: nil, width: 1200, height: 630, bitsPerComponent: 8, bytesPerRow: 0,
    space: sRGB, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
ctx.interpolationQuality = .high
func rgb(_ hex: Int, _ alpha: CGFloat = 1) -> CGColor {
    let components = [16, 8, 0].map { CGFloat((hex >> $0) & 255) / 255 }
    return CGColor(colorSpace: sRGB, components: components + [alpha])!
}
func paper(_ box: CGRect, _ color: CGColor, _ radius: CGFloat, shadow: CGFloat = 0) {
    ctx.saveGState()
    if shadow > 0 {
        ctx.setShadow(offset: CGSize(width: 0, height: -6), blur: shadow, color: rgb(0x012624, 0.22))
    }
    ctx.setFillColor(color)
    ctx.addPath(CGPath(roundedRect: box, cornerWidth: radius, cornerHeight: radius, transform: nil))
    ctx.fillPath()
    ctx.restoreGState()
}
func label(
    _ string: String, x: CGFloat, y: CGFloat, font: NSFont, color: CGColor, kern: CGFloat = 0, max: CGFloat
) {
    let attrs: [NSAttributedString.Key: Any] = [
        .font: font, .foregroundColor: NSColor(cgColor: color)!, .kern: kern,
    ]
    let ct = CTLineCreateWithAttributedString(NSAttributedString(string: string, attributes: attrs))
    let b = CTLineGetBoundsWithOptions(ct, .useGlyphPathBounds)
    precondition(b.width <= max, "\(string) width \(b.width)")
    ctx.textMatrix = .identity
    ctx.textPosition = CGPoint(x: x - b.minX, y: y)
    CTLineDraw(ct, ctx)
}
let ink = rgb(0x141f1c)
let jade = rgb(0x066158)
let ivory = rgb(0xf6f3eb)
paper(CGRect(x: 0, y: 0, width: 1200, height: 630), ivory, 0)
let icon = CGImageSourceCreateImageAtIndex(
    CGImageSourceCreateWithURL(dir.appendingPathComponent("app-icon.jpg") as CFURL, nil)!, 0, nil)!
let iconBox = CGRect(x: 68, y: 458, width: 100, height: 100)
paper(iconBox, jade, 23, shadow: 14)
ctx.saveGState()
ctx.addPath(CGPath(roundedRect: iconBox, cornerWidth: 23, cornerHeight: 23, transform: nil))
ctx.clip()
ctx.draw(icon, in: iconBox)
ctx.restoreGState()
label(
    "Persian Scan", x: 193, y: 515, font: .systemFont(ofSize: 40, weight: .bold), color: ink, kern: -1.4,
    max: 452)
label(
    "Offline OCR  ·  iPhone & iPad", x: 193, y: 476, font: .systemFont(ofSize: 24, weight: .medium),
    color: jade, kern: -0.35, max: 458)
let serif = NSFont(name: "IowanOldStyle-Bold", size: 78) ?? NSFont(name: "TimesNewRomanPS-BoldMT", size: 78)!
label("Copy Persian text", x: 66, y: 328, font: serif, color: ink, kern: -3.9, max: 635)
label("from a photo.", x: 66, y: 245, font: serif, color: ink, kern: -3.9, max: 600)
label(
    "متن فارسی را از عکس و سند کپی کنید.", x: 68, y: 158, font: .systemFont(ofSize: 37, weight: .medium),
    color: jade, max: 615)
label(
    "neuralint.io", x: 69, y: 64, font: .systemFont(ofSize: 24, weight: .semibold), color: rgb(0x455650),
    kern: -0.7, max: 320)
let source = CGPDFDocument(dir.appendingPathComponent("reading-circle.pdf") as CFURL)!
let page = source.page(at: 1)!
let rect = page.getBoxRect(.mediaBox)
precondition(rect.width == 650 && rect.height == 820)
func sheet(rotate: CGFloat, x: CGFloat = 930, y: CGFloat = 315, color: CGColor, front: Bool = false) {
    ctx.saveGState()
    ctx.translateBy(x: x, y: y)
    ctx.rotate(by: rotate * CGFloat.pi / 180)
    ctx.scaleBy(x: 0.577, y: 0.577)
    ctx.translateBy(x: -rect.midX, y: -rect.midY)
    paper(rect, color, 3, shadow: front ? 34 : 22)
    if front {
        ctx.drawPDFPage(page)
        ctx.setBlendMode(.multiply)
        // Left margins and baselines of the three lines in the opening paragraph.
        for (left, top) in [(190, 199), (179, 249), (207, 299)] {
            paper(CGRect(x: left, y: 820 - top - 35, width: 606 - left, height: 35), rgb(0x7df9d6, 0.72), 5)
        }
    }
    ctx.restoreGState()
}
sheet(rotate: 13, x: 906, y: 312, color: rgb(0x0c635a))
sheet(rotate: -9, x: 937, y: 311, color: rgb(0x9edac9))
sheet(rotate: 2, x: 928, y: 315, color: rgb(0xfffef9), front: true)
let output = dir.appendingPathComponent("share.jpg")
let dst = CGImageDestinationCreateWithURL(output as CFURL, UTType.jpeg.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(
    dst, ctx.makeImage()!, [kCGImageDestinationLossyCompressionQuality: 0.95] as CFDictionary)
precondition(CGImageDestinationFinalize(dst))
