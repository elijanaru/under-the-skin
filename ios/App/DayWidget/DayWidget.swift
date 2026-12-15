// Underskin home screen and lock screen widget (28 Nov 2026): her cycle day, phase, today's mode and one tip.
// The app writes the next 14 days into the shared app group (UTSWidgetPlugin in SceneDelegate.swift), already in her
// language, so the widget stays right for two weeks even if she doesn't open the app.
import WidgetKit
import SwiftUI
import UIKit

private let groupID = "group.com.elijanaru.undertheskin"

struct UDay: Codable {
    let d: String, n: Int, L: Int, ph: String, phn: String, mode: String, tip: String, sub: String, day: String, dl: String, today: String
    var focT: String? = nil, teaS: String? = nil
    var bleed: Int? = nil
    var who: String? = nil, go: String? = nil // his widget (10 Dec 2026): her name, and where a tap takes him (her page)
    var line: String? = nil // one sentence: work, going out, rest (14 Dec 2026)
    var say: String? = nil, work: String? = nil, teaN: String? = nil, cup: String? = nil, move: String? = nil, ease: String? = nil, moveT: String? = nil, easeT: String? = nil, tea: String? = nil, teaWhy: String? = nil, teaFor: String? = nil
    static let sample = UDay(d: "", n: 12, L: 28, ph: "follicular", phn: "Follicular", mode: "Build", tip: "Train more, try something new.", sub: "Period in 16 days", day: "Day", dl: "Day 12", today: "Today", focT: "Focus", teaS: "Tea", line: "Start new things, say yes to plans, sleep well.", say: "Start new things", work: "Start new projects, brainstorm, learn, say yes to plans.", teaN: "Green tea", cup: "greentea", move: "Try something new", ease: "Overbooking", moveT: "Move", easeT: "Go easy on", tea: "🍵 Green tea", teaWhy: "Calm energy and antioxidants as estrogen rises.", teaFor: "Calm energy")
}
struct UNow: Codable {
    static let sample = UNow(d: "", feel: "Calm · Good energy", ask: "How do you feel today?", check: "Tap to check in", feelT: "How you feel", teaT: "Your tea today", alerts: ["🌙 Late nights lately"], headsT: "Heads-up")
    let d: String; var link: String? = nil, feel: String? = nil, ask: String? = nil, check: String? = nil, feelT: String? = nil, teaT: String? = nil, alerts: [String]? = nil, headsT: String? = nil }
struct UPayload: Codable { let days: [UDay]; var now: UNow? = nil; let empty: String?; var desc: String? = nil } // desc: the gallery line in her language

private func loadPayload() -> UPayload? {
    guard let s = UserDefaults(suiteName: groupID)?.string(forKey: "uts.widget"), let data = s.data(using: .utf8) else { return nil }
    return try? JSONDecoder().decode(UPayload.self, from: data)
}

struct DayEntry: TimelineEntry { let date: Date; let day: UDay?; let empty: String; var now: UNow? = nil }

struct DayProvider: TimelineProvider {
    // her own day in her language once the app has run; the English sample only before the very first launch
    func placeholder(in context: Context) -> DayEntry { entries().first(where: { $0.day != nil }) ?? DayEntry(date: Date(), day: .sample, empty: "", now: .sample) }
    func getSnapshot(in context: Context, completion: @escaping (DayEntry) -> Void) {
        let e = entries()
        completion(e.first(where: { $0.day != nil }) ?? DayEntry(date: Date(), day: .sample, empty: "", now: .sample))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<DayEntry>) -> Void) {
        let e = entries()
        completion(Timeline(entries: e.isEmpty ? [DayEntry(date: Date(), day: nil, empty: loadPayload()?.empty ?? "Open Underskin to see your day")] : e, policy: .atEnd))
    }
    // one entry per day from today, switching at midnight; after the last known day it asks her to open the app
    private func entries() -> [DayEntry] {
        guard let p = loadPayload() else { return [] }
        let cal = Calendar.current, today = cal.startOfDay(for: Date()), empty = p.empty ?? "Open Underskin to see your day"
        let f = DateFormatter(); f.calendar = Calendar(identifier: .gregorian); f.locale = Locale(identifier: "en_US_POSIX"); f.timeZone = .current; f.dateFormat = "yyyy-MM-dd"
        var out: [DayEntry] = []
        for d in p.days {
            guard let dt = f.date(from: d.d) else { continue }
            let s = cal.startOfDay(for: dt)
            if s < today { continue }
            out.append(DayEntry(date: s == today ? Date() : s, day: d, empty: empty, now: p.now?.d == d.d ? p.now : nil))
        }
        if let last = out.last, let next = cal.date(byAdding: .day, value: 1, to: cal.startOfDay(for: last.date)) { out.append(DayEntry(date: next, day: nil, empty: empty)) }
        return out
    }
}

// ---------- look: Arch garden (2 Dec 2026, her pick): her arch window in blush-to-willow light, the lotus big on its pond,
// the day in pixel dots, and frosted pearl cards with one fact per line ----------
extension Color { init(hex h: UInt32) { self.init(red: Double((h >> 16) & 0xff) / 255, green: Double((h >> 8) & 0xff) / 255, blue: Double(h & 0xff) / 255) } }
private let ink = Color(hex: 0x304023)
private let willow = Color(hex: 0x8c9768)
private let rose = Color(hex: 0xc2577a)
private func accent(_ ph: String) -> Color {
    switch ph { case "menstrual": return Color(hex: 0xc2577a); case "follicular": return Color(hex: 0x6c823e); case "ovulatory": return Color(hex: 0xb9862f); default: return Color(hex: 0x8e6fa8) }
}
private func rounded(_ size: CGFloat, _ weight: Font.Weight = .regular) -> Font { .system(size: size, weight: weight, design: .rounded) }
private struct Garden: View {
    var body: some View {
        LinearGradient(stops: [.init(color: Color(hex: 0xf8e9ec), location: 0), .init(color: Color(hex: 0xf7ddd5), location: 0.42),
                               .init(color: Color(hex: 0xf2e2c8), location: 0.68), .init(color: Color(hex: 0xcfd4ad), location: 1)], startPoint: .top, endPoint: .bottom)
    }
}
// the arch with its scalloped top; the sides run down past the bottom edge of the widget
private struct Arch: Shape {
    var flat: CGFloat = 1 // below 1 the scalloped top is lower and wider, like the app's window
    func path(in r: CGRect) -> Path {
        var p = Path(); let u = r.width / 100
        func pt(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: r.minX + x * u, y: r.minY + y * u * flat) }
        p.move(to: CGPoint(x: r.minX + 6 * u, y: r.maxY + 40)); p.addLine(to: pt(6, 46))
        p.addCurve(to: pt(21, 26), control1: pt(6, 31), control2: pt(17, 27))
        p.addCurve(to: pt(41, 12.5), control1: pt(23, 15), control2: pt(35, 10))
        p.addCurve(to: pt(59, 12.5), control1: pt(46, 6), control2: pt(54, 6))
        p.addCurve(to: pt(79, 26), control1: pt(65, 10), control2: pt(77, 15))
        p.addCurve(to: pt(94, 46), control1: pt(83, 27), control2: pt(94, 31))
        p.addLine(to: CGPoint(x: r.minX + 94 * u, y: r.maxY + 40)); return p
    }
}
private struct ArchFrame: View {
    var flat: CGFloat = 1
    var body: some View { Arch(flat: flat).fill(Color.white.opacity(0.42)).overlay(Arch(flat: flat).stroke(willow.opacity(0.9), lineWidth: 1.1)) }
}
// Her lotus, grounded (3 Dec 2026, her note: it looked random and touched the arch): a soft light behind it, resting on a
// water line with a faint reflection. Each size keeps it clear of the arch's scallops and sides.
private struct LotusOnPond: View {
    // her pink logo lotus (4 Dec 2026, her ask: one lotus everywhere, the same as the logo), on a soft light
    let w: CGFloat
    var body: some View {
        let h = w * 1.02
        Image("lotus").resizable().interpolation(.high).aspectRatio(contentMode: .fit).frame(width: w, height: h)
            .background(
                Ellipse().fill(RadialGradient(colors: [Color.white.opacity(0.7), Color.white.opacity(0.2), .clear], center: .center, startRadius: 0, endRadius: w * 0.6))
                    .frame(width: w * 1.2, height: h * 1.5).offset(y: h * 0.06)
            )
    }
}
// her tea as the app's own 3D cup render (28 Nov 2026, her ask: a picture of the tea, not just words)
private struct TeaCup: View {
    let cup: String?
    let size: CGFloat
    var body: some View {
        if let c = cup, UIImage(named: "cup-\(c)") != nil {
            Image("cup-\(c)").resizable().interpolation(.high).aspectRatio(contentMode: .fit).frame(width: size, height: size)
                .shadow(color: ink.opacity(0.18), radius: 4, y: 3)
        }
    }
}
private func hasCup(_ d: UDay) -> Bool { if let c = d.cup { return UIImage(named: "cup-\(c)") != nil } else { return false } }
private struct Eyebrow: View {
    let t: String
    var body: some View { Text(t.uppercased()).font(rounded(9.5, .medium)).tracking(1.5).foregroundColor(ink.opacity(0.55)).lineLimit(1).minimumScaleFactor(0.6).layoutPriority(1) } // long labels (Spanish) shrink a little to fit the width, never cut; the text under them gives way first
}

// Pixel numbers (1 Dec 2026, her ask): the day count is drawn as a dot matrix, like the pixel numbers in the app.
// Drawn here as little round dots, so the widget needs no font file.
private let PIX: [[UInt8]] = [
    [0b01110, 0b10001, 0b10011, 0b10101, 0b11001, 0b10001, 0b01110], [0b00100, 0b01100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
    [0b01110, 0b10001, 0b00001, 0b00010, 0b00100, 0b01000, 0b11111], [0b11110, 0b00001, 0b00001, 0b01110, 0b00001, 0b00001, 0b11110],
    [0b00010, 0b00110, 0b01010, 0b10010, 0b11111, 0b00010, 0b00010], [0b11111, 0b10000, 0b11110, 0b00001, 0b00001, 0b10001, 0b01110],
    [0b00110, 0b01000, 0b10000, 0b11110, 0b10001, 0b10001, 0b01110], [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b01000, 0b01000],
    [0b01110, 0b10001, 0b10001, 0b01110, 0b10001, 0b10001, 0b01110], [0b01110, 0b10001, 0b10001, 0b01111, 0b00001, 0b00010, 0b01100]]
private struct PixelGlyph: Shape {
    let rows: [UInt8]; let dot: CGFloat; let gap: CGFloat
    func path(in r: CGRect) -> Path {
        var p = Path()
        for (y, row) in rows.enumerated() { for x in 0..<5 where row & (UInt8(1) << UInt8(4 - x)) != 0 {
            // 14 Dec 2026 (her ask: "like a pixel font, not dots"): solid square pixels that touch, so the digits read as one shape
            let c = dot + gap
            p.addRect(CGRect(x: CGFloat(x) * c, y: CGFloat(y) * c, width: c + 0.3, height: c + 0.3)) } }
        return p
    }
}
private struct PixelNumber: View {
    let n: Int
    var dot: CGFloat = 3.2
    var body: some View {
        let ds = String(max(0, n)).compactMap { $0.wholeNumberValue }, gap = dot * 0.42, cell = dot + gap
        HStack(spacing: cell * 1.15) {
            ForEach(0..<ds.count, id: \.self) { i in
                PixelGlyph(rows: PIX[ds[i]], dot: dot, gap: gap).fill(ink).frame(width: cell * 5 - gap, height: cell * 7 - gap)
            }
        }.accessibilityElement().accessibilityLabel(Text("\(n)"))
    }
}
// "DAY" in small caps next to the pixel number
private struct DayNumber: View {
    let d: UDay
    var dot: CGFloat = 3.2
    var body: some View {
        HStack(alignment: .center, spacing: 6) {
            Text(d.day.uppercased()).font(rounded(dot * 3.1, .medium)).tracking(1.6).foregroundColor(ink.opacity(0.6)).lineLimit(1).fixedSize()
            PixelNumber(n: d.n, dot: dot)
        }
    }
}
// the day as a little pearl ticket (4 Dec 2026, her ask: "the flower day 1, 2, 3, make it cute"): DAY in her phase colour,
// the number in pixel dots, a tiny sparkle on the corner
private struct DayBadge: View {
    let d: UDay
    var dot: CGFloat = 2.5
    var body: some View {
        HStack(alignment: .center, spacing: dot * 2.2) {
            Text(d.day.uppercased()).font(rounded(dot * 3.5, .semibold)).tracking(1.4).foregroundColor(accent(d.ph)).lineLimit(1).fixedSize()
            PixelNumber(n: d.n, dot: dot)
        }
        .padding(.horizontal, dot * 4).padding(.vertical, dot * 1.9)
        .background(Capsule().fill(Color.white.opacity(0.88)))
        .overlay(Capsule().stroke(accent(d.ph).opacity(0.32), lineWidth: 0.7))
        .overlay(Text("✦").font(.system(size: dot * 3.6)).foregroundColor(accent(d.ph).opacity(0.75)).offset(x: dot * 2.6, y: -dot * 2.4), alignment: .topTrailing)
        .shadow(color: accent(d.ph).opacity(0.16), radius: 4, y: 2)
    }
}
// a frosted pearl card
private struct Pearl<C: View>: View {
    var pad: CGFloat = 10
    var radius: CGFloat = 15
    @ViewBuilder let content: C
    var body: some View {
        content.padding(pad)
            .background(RoundedRectangle(cornerRadius: radius, style: .continuous).fill(Color.white.opacity(0.66)))
            .overlay(RoundedRectangle(cornerRadius: radius, style: .continuous).stroke(Color.white.opacity(0.95), lineWidth: 0.7))
    }
}
// one fact per line: her phase, then when her period comes
private struct PhaseLine: View {
    let d: UDay
    var size: CGFloat = 12
    var body: some View {
        HStack(spacing: 5) { Circle().fill(accent(d.ph)).frame(width: size * 0.56, height: size * 0.56)
            Text(d.phn).font(rounded(size, .semibold)).foregroundColor(accent(d.ph)).lineLimit(1).minimumScaleFactor(0.75) }
    }
}
private struct PeriodLine: View {
    let d: UDay
    var size: CGFloat = 11.5
    var body: some View {
        HStack(spacing: 5) { Image(systemName: "drop.fill").font(.system(size: size * 0.74)).foregroundColor(rose).frame(width: size * 0.56)
            Text(d.sub).font(rounded(size, .medium)).foregroundColor(ink).lineLimit(1).minimumScaleFactor(0.7) }
    }
}
private struct FactRows: View {
    let d: UDay
    var body: some View {
        Pearl(pad: 7, radius: 13) { VStack(alignment: .leading, spacing: 3) { PhaseLine(d: d, size: 11.5); if d.bleed != 1 { PeriodLine(d: d, size: 10.5) } }.frame(maxWidth: .infinity, alignment: .leading) }
    }
}
// the same two facts side by side, for the wide widgets
private struct FactBar: View {
    let d: UDay
    var body: some View {
        Pearl(pad: 0, radius: 14) {
            HStack(spacing: 0) {
                PhaseLine(d: d, size: 12.5).frame(maxWidth: .infinity)
                if d.bleed != 1 {
                    Rectangle().fill(ink.opacity(0.12)).frame(width: 0.7, height: 18)
                    PeriodLine(d: d, size: 12).frame(maxWidth: .infinity)
                }
            }.padding(.vertical, 6.5).padding(.horizontal, 6)
        }
    }
}
// the pearl pill with her mode: Slow down, Build, Push, Steady...
private struct ModePill: View {
    let d: UDay
    var body: some View {
        HStack(spacing: 4) { Circle().fill(accent(d.ph)).frame(width: 5, height: 5); Text(d.mode).font(rounded(10.5, .semibold)).foregroundColor(ink).lineLimit(1) }
            .padding(.horizontal, 8).padding(.vertical, 3).background(Capsule().fill(Color.white.opacity(0.8))).overlay(Capsule().stroke(accent(d.ph).opacity(0.3), lineWidth: 0.6))
    }
}

// small: the lotus big under the arch, the day in pixel dots, then phase and period, one per line
private struct SmallView: View {
    let d: UDay
    var body: some View {
        ZStack(alignment: .top) {
            ArchFrame(flat: 0.8).padding(.horizontal, -2).padding(.top, 2)
            VStack(spacing: 0) {
                LotusOnPond(w: d.who == nil ? 58 : 50).padding(.top, d.who == nil ? 29 : 27)
                if let w = d.who { Text(w).font(rounded(11.5, .semibold)).foregroundColor(ink).lineLimit(1).minimumScaleFactor(0.7).padding(.horizontal, 18) }
                DayBadge(d: d, dot: 2.2).padding(.top, 3)
                Spacer(minLength: 2)
                FactRows(d: d).padding(.horizontal, 14).padding(.bottom, 10)
            }
        }
    }
}

// medium (4 Dec 2026, her ask): the arch in the middle, wider, with the lotus and a cute day ticket; on the left what today
// is for (her mode, her focus, one specific thing to go easy on); on the right her tea as a big 3D cup with its name.
// No period line here: on bleeding days the day already says it.
private struct Fact: View {
    let label: String
    let value: String
    var size: CGFloat = 12.5
    var tint: Color = ink
    var body: some View {
        VStack(alignment: .leading, spacing: 1) {
            Eyebrow(t: label)
            Text(value).font(rounded(size, .semibold)).foregroundColor(tint).lineLimit(2).minimumScaleFactor(0.72).multilineTextAlignment(.leading)
        }.frame(maxWidth: .infinity, alignment: .leading)
    }
}
private struct MediumView: View {
    let d: UDay
    // 14 Dec 2026, her ask: the day big and clear with her phase and period on the left, one tea right in the middle
    // under the arch, and one sentence on how to spend today (work, going out, rest) on the right. Even spacing.
    var body: some View {
        HStack(alignment: .center, spacing: 0) {
            VStack(alignment: .leading, spacing: 5) {
                if let w = d.who { Text(w).font(rounded(12, .semibold)).foregroundColor(ink).lineLimit(1).minimumScaleFactor(0.7) }
                Text(d.day.uppercased()).font(rounded(10.5, .semibold)).tracking(1.6).foregroundColor(accent(d.ph)).lineLimit(1)
                PixelNumber(n: d.n, dot: 4.4).padding(.bottom, 3)
                PhaseLine(d: d, size: 12)
                if d.bleed != 1 { PeriodLine(d: d, size: 11) }
            }.frame(maxWidth: .infinity, alignment: .leading).padding(.leading, 16)
            Link(destination: utsURL(d.go, "underskin://open#/do/tea")) {
                ZStack(alignment: .top) {
                    ArchFrame(flat: 0.8).padding(.top, 6)
                    VStack(spacing: 2) {
                        Spacer(minLength: 0)
                        if hasCup(d) { TeaCup(cup: d.cup, size: 64) }
                        else { Text(String((d.tea ?? "🍵").prefix(2))).font(.system(size: 38)) }
                        Text(d.teaN ?? "").font(rounded(12.5, .semibold)).foregroundColor(ink).lineLimit(2).minimumScaleFactor(0.75).multilineTextAlignment(.center)
                        if let f = d.teaFor, !f.isEmpty {
                            Text(f).font(rounded(10.5, .medium)).foregroundColor(accent(d.ph)).lineLimit(1).minimumScaleFactor(0.75)
                        }
                        Spacer(minLength: 0)
                    }.padding(.horizontal, 12).padding(.top, 22).padding(.bottom, 6)
                }.frame(width: 124)
            }
            VStack(alignment: .leading, spacing: 4) {
                Eyebrow(t: d.who == nil ? d.today : (d.focT ?? "How to help"))
                Text(d.who == nil ? (d.line ?? d.say ?? d.tip) : (d.say ?? d.tip)).font(rounded(13.5, .semibold)).foregroundColor(ink).lineLimit(4).minimumScaleFactor(0.75).multilineTextAlignment(.leading).fixedSize(horizontal: false, vertical: true)
            }.frame(maxWidth: .infinity, alignment: .leading).padding(.leading, 12).padding(.trailing, 14)
        }.padding(.vertical, 8)
    }
}

// large: the arch across the top with the lotus big, then the two facts, today, how she feels and her tea
private struct LargeView: View {
    let d: UDay
    let now: UNow?
    var body: some View {
        ZStack(alignment: .top) {
            ArchFrame(flat: 0.62).padding(.horizontal, -8)
            VStack(spacing: 7) {
                VStack(spacing: 4) { LotusOnPond(w: d.who == nil ? 104 : 92).padding(.top, d.who == nil ? 38 : 34)
                    if let w = d.who { Text(w).font(rounded(14, .semibold)).foregroundColor(ink).lineLimit(1) }
                    DayBadge(d: d, dot: 2.9) }
                FactBar(d: d)
                Pearl(pad: 10) {
                    VStack(alignment: .leading, spacing: 2) {
                        HStack { Eyebrow(t: d.today); Spacer(minLength: 0); ModePill(d: d) }
                        Text(d.say ?? d.sub).font(rounded(16, .semibold)).foregroundColor(ink).lineLimit(1).minimumScaleFactor(0.8)
                        // a heads-up for today comes first; without one, how to work today
                        Text(now?.alerts?.first ?? d.work ?? d.tip).font(rounded(11.5)).foregroundColor(ink.opacity(0.8)).lineLimit(1).minimumScaleFactor(0.8)
                    }.frame(maxWidth: .infinity, alignment: .leading)
                }
                HStack(spacing: 7) {
                    Link(destination: utsURL(now?.link ?? d.go, "underskin://open#/log")) {
                        Pearl(pad: 10) {
                            VStack(alignment: .leading, spacing: 3) {
                                Eyebrow(t: now?.feelT ?? "How you feel")
                                if let f = now?.feel, !f.isEmpty {
                                    Text(f).font(rounded(13, .semibold)).foregroundColor(ink).lineLimit(2).minimumScaleFactor(0.8)
                                } else {
                                    Text(now?.ask ?? "How do you feel today?").font(rounded(13, .semibold)).foregroundColor(ink).lineLimit(2).minimumScaleFactor(0.8)
                                    Text(now?.check ?? "Tap to check in").font(rounded(10.5)).foregroundColor(accent(d.ph)).lineLimit(1)
                                }
                            }.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                        }
                    }
                    Link(destination: utsURL(d.go, "underskin://open#/do/tea")) {
                        Pearl(pad: 7) {
                            Group {
                                if hasCup(d) {
                                    VStack(spacing: 2) {
                                        TeaCup(cup: d.cup, size: 50)
                                        Text(d.teaN ?? "").font(rounded(12, .semibold)).foregroundColor(ink).multilineTextAlignment(.center).lineLimit(1).minimumScaleFactor(0.7)
                                    }
                                } else {
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text(d.tea ?? "").font(rounded(13, .semibold)).foregroundColor(ink).lineLimit(1).minimumScaleFactor(0.75)
                                        Text(d.teaWhy ?? "").font(rounded(10.5)).foregroundColor(ink.opacity(0.7)).lineLimit(2).minimumScaleFactor(0.85)
                                    }
                                }
                            }.frame(maxWidth: .infinity, maxHeight: .infinity)
                        }
                    }
                }.frame(height: 76)
                Spacer(minLength: 0)
            }.padding(.horizontal, 22)
        }
    }
}

// The arch runs edge to edge, so the widget's own margins are taken back (iOS 17 adds them by itself).
@available(iOSApplicationExtension 17.0, *)
private struct Bleed<C: View>: View {
    @Environment(\.widgetContentMargins) var m
    @ViewBuilder let content: C
    var body: some View { content.padding(.top, -m.top).padding(.bottom, -m.bottom).padding(.leading, -m.leading).padding(.trailing, -m.trailing) }
}
private extension View {
    @ViewBuilder func widgetBack<B: View>(_ b: B) -> some View {
        if #available(iOSApplicationExtension 17.0, *) { containerBackground(for: .widget) { b } } else { padding(14).background(b) }
    }
    @ViewBuilder func gardenBack() -> some View {
        if #available(iOSApplicationExtension 17.0, *) { Bleed { self }.containerBackground(for: .widget) { Garden() } } else { background(Garden()) }
    }
}

struct DayWidgetView: View {
    @Environment(\.widgetFamily) var family
    let e: DayEntry
    var body: some View {
        if let d = e.day {
            Group { switch family {
            case .accessoryCircular:
                Gauge(value: Double(min(max(d.n, 1), max(d.L, 2))), in: 1...Double(max(d.L, 2))) { Text(d.day) } currentValueLabel: { Text("\(d.n)").monospacedDigit() }
                    .gaugeStyle(.accessoryCircular).widgetBack(Color.clear)
            case .accessoryRectangular:
                VStack(alignment: .leading, spacing: 1) {
                    Text("\(d.dl) · \(d.phn)").font(.headline).lineLimit(1).minimumScaleFactor(0.8)
                    Text("\(d.mode) · \(d.say ?? "")").font(.body).lineLimit(1).minimumScaleFactor(0.8)
                    Text(d.sub).font(.caption).foregroundStyle(.secondary).lineLimit(1)
                }.frame(maxWidth: .infinity, alignment: .leading).widgetBack(Color.clear)
            case .accessoryInline:
                Text("\(d.dl) · \(d.phn) · \(d.mode)").widgetBack(Color.clear)
            case .systemMedium:
                MediumView(d: d).gardenBack()
            case .systemLarge:
                LargeView(d: d, now: e.now).gardenBack()
            default:
                SmallView(d: d).gardenBack()
            } }.widgetURL(d.go == nil ? nil : utsURL(d.go, "underskin://open"))
        } else {
            switch family {
            case .accessoryCircular, .accessoryRectangular, .accessoryInline:
                Text("Underskin").widgetBack(Color.clear)
            default:
                VStack(alignment: .leading, spacing: 6) {
                    LotusOnPond(w: 66)
                    Spacer(minLength: 0)
                    Text(e.empty).font(rounded(14, .medium)).foregroundColor(ink).lineLimit(3)
                }.frame(maxWidth: .infinity, alignment: .leading).widgetBack(Garden())
            }
        }
    }
}

@main
struct DayWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "UTSDay", provider: DayProvider()) { e in DayWidgetView(e: e) }
            .configurationDisplayName("Underskin")
            .description(Text(loadPayload()?.desc ?? "Your day and your phase, or how she feels today and how to help."))
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

// Security review 10 Dec 2026: the widget only ever opens the app itself, never a web page, phone number or other app
func utsURL(_ s: String?, _ fallback: String) -> URL {
    if let s = s, let u = URL(string: s), u.scheme?.lowercased() == "underskin" { return u }
    return URL(string: fallback) ?? URL(string: "underskin://open")!
}
