// Original geometric artwork. Run from the repository root with macOS Swift/AppKit.
import AppKit

func color(_ hex: UInt32) -> NSColor {
    NSColor(srgbRed: CGFloat((hex >> 16) & 255)/255, green: CGFloat((hex >> 8) & 255)/255, blue: CGFloat(hex & 255)/255, alpha: 1)
}
func box(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ radius: CGFloat, _ fill: UInt32) {
    color(fill).setFill()
    NSBezierPath(roundedRect: NSRect(x:x, y:y, width:w, height:h), xRadius:radius, yRadius:radius).fill()
}
func text(_ string: String, _ x: CGFloat, _ y: CGFloat, _ size: CGFloat, _ fill: UInt32, bold: Bool = false) {
    (string as NSString).draw(at: NSPoint(x:x,y:y), withAttributes: [.font: NSFont.systemFont(ofSize:size, weight:bold ? .bold : .regular), .foregroundColor:color(fill)])
}
func symbol(_ x: CGFloat, _ y: CGFloat, _ scale: CGFloat) {
    box(x,y,256*scale,256*scale,56*scale,0x15332F)
    for i in 0..<3 {
        let top = y + CGFloat(53+i*57)*scale
        box(x+48*scale,top,28*scale,28*scale,8*scale,i == 1 ? 0xE8BD70 : 0x6ED8B3)
        box(x+96*scale,top+8*scale,CGFloat(i == 1 ? 88 : 110)*scale,12*scale,6*scale,0xDFF5EB)
    }
}
func save(_ width: Int, _ height: Int, _ path: String, _ paint: () -> Void) {
    let image=NSImage(size:NSSize(width:width,height:height))
    image.lockFocusFlipped(true)
    paint()
    let rep=NSBitmapImageRep(focusedViewRect:NSRect(x:0,y:0,width:width,height:height))!
    image.unlockFocus()
    // Set explicit pixel dimensions independent of display scale.
    let output=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:width,pixelsHigh:height,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current=NSGraphicsContext(bitmapImageRep:output)
    rep.draw(in:NSRect(x:0,y:0,width:width,height:height))
    NSGraphicsContext.restoreGraphicsState()
    try! output.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:path))
}
save(256,256,"assets/icon.png") { symbol(0,0,1) }
save(1600,1000,"assets/cover.png") {
    box(0,0,1600,1000,0,0x0E1C1B)
    box(1040,-100,640,1200,180,0x122A26)
    symbol(100,100,0.36)
    text("BACKLOG.MD FOR ORCA",218,128,23,0x93CFB9,bold:true)
    text("Your next task,",100,290,82,0xF2F8F3,bold:true)
    text("within reach.",100,385,82,0xF2F8F3,bold:true)
    text("Browse. Review. Start a worktree.",104,525,29,0xA5BFB4)
    box(104,625,255,54,27,0x21483D)
    text("3 In Review",132,636,25,0xACEDD0,bold:true)
    text("Illustrated counter",104,696,18,0x8BA69A)
    box(910,215,590,570,30,0xEAF1E9)
    text("Backlog.md",950,254,34,0x15332F,bold:true)
    text("IN REVIEW",950,331,17,0x567467,bold:true)
    let tasks=[("TASK-12","Add login rate limit"),("TASK-18","Improve search hints"),("TASK-24","Test keyboard shortcuts")]
    for (index,task) in tasks.enumerated() {
        let top=CGFloat(379+index*110)
        box(942,top,526,94,14,0xFFFFFF)
        box(960,top+23,6,45,3,0x3E9B79)
        text(task.0,985,top+15,17,0x577366,bold:true)
        text(task.1,985,top+43,23,0x15332F,bold:true)
    }
    text("FICTIONAL TASKS / ORIGINAL ILLUSTRATION",104,905,17,0x73988A)
}
