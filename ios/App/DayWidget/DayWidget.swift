// Underskin home screen and lock screen widget (28 Nov 2026): her cycle day, phase, today's mode and one tip.
// The app writes the next 14 days into the shared app group (UTSWidgetPlugin in SceneDelegate.swift), already in her
// language, so the widget stays right for two weeks even if she doesn't open the app.
import WidgetKit
import SwiftUI
import UIKit

private let groupID = "group.com.elijanaru.undertheskin"

struct UDay: Codable {
    let d: String, n: Int, L: Int, ph: String, phn: String, mode: String, tip: String, sub: String, day: String, dl: String, today: String
    var say: String? = nil, work: String? = nil, teaN: String? = nil, cup: String? = nil, move: String? = nil, ease: String? = nil, moveT: String? = nil, easeT: String? = nil, tea: String? = nil, teaWhy: String? = nil
    static let sample = UDay(d: "", n: 12, L: 28, ph: "follicular", phn: "Follicular", mode: "Build", tip: "Train more, try something new.", sub: "Period in 16 days", day: "Day", dl: "Day 12", today: "Today", say: "Start new things", work: "Start new projects, brainstorm, learn, say yes to plans.", teaN: "Green tea", cup: "greentea", tea: "🍵 Green tea", teaWhy: "Calm energy and antioxidants as estrogen rises.")
}
struct UNow: Codable {
    static let sample = UNow(d: "", feel: "Calm · Good energy", ask: "How do you feel today?", check: "Tap to check in", feelT: "How you feel", teaT: "Your tea today", alerts: ["🌙 Late nights lately"], headsT: "Heads-up")
    let d: String; var feel: String? = nil, ask: String? = nil, check: String? = nil, feelT: String? = nil, teaT: String? = nil, alerts: [String]? = nil, headsT: String? = nil }
struct UPayload: Codable { let days: [UDay]; var now: UNow? = nil; let empty: String? }

private func loadPayload() -> UPayload? {
    guard let s = UserDefaults(suiteName: groupID)?.string(forKey: "uts.widget"), let data = s.data(using: .utf8) else { return nil }
    return try? JSONDecoder().decode(UPayload.self, from: data)
}

struct DayEntry: TimelineEntry { let date: Date; let day: UDay?; let empty: String; var now: UNow? = nil }

struct DayProvider: TimelineProvider {
    func placeholder(in context: Context) -> DayEntry { DayEntry(date: Date(), day: .sample, empty: "", now: .sample) }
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

// ---------- look: misty blush page, palm-leaf ink, a soft tint of her phase ----------
extension Color { init(hex h: UInt32) { self.init(red: Double((h >> 16) & 0xff) / 255, green: Double((h >> 8) & 0xff) / 255, blue: Double(h & 0xff) / 255) } }
private let ink = Color(hex: 0x304023)
private func accent(_ ph: String) -> Color {
    switch ph { case "menstrual": return Color(hex: 0xc2577a); case "follicular": return Color(hex: 0x6c823e); case "ovulatory": return Color(hex: 0xb9862f); default: return Color(hex: 0x8e6fa8) }
}
private struct Mist: View {
    let ph: String
    var body: some View {
        ZStack {
            LinearGradient(colors: [Color(hex: 0xfcf5f7), Color(hex: 0xf6e8eb), Color(hex: 0xeef0e3)], startPoint: .top, endPoint: .bottom)
            RadialGradient(colors: [accent(ph).opacity(0.22), .clear], center: .topTrailing, startRadius: 2, endRadius: 150)
            RadialGradient(colors: [Color.white.opacity(0.7), .clear], center: .bottomLeading, startRadius: 2, endRadius: 120)
        }
    }
}
private extension View {
    @ViewBuilder func widgetBack<B: View>(_ b: B) -> some View {
        if #available(iOSApplicationExtension 17.0, *) { containerBackground(for: .widget) { b } } else { padding(14).background(b) }
    }
}

// Pixel numbers (1 Dec 2026, her ask): the day count is drawn as a dot matrix, like the pixel numbers in the app.
// Drawn here as little rounded squares, so the widget needs no font file.
private let PIX: [[UInt8]] = [
    [0b01110, 0b10001, 0b10011, 0b10101, 0b11001, 0b10001, 0b01110], [0b00100, 0b01100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
    [0b01110, 0b10001, 0b00001, 0b00010, 0b00100, 0b01000, 0b11111], [0b11110, 0b00001, 0b00001, 0b01110, 0b00001, 0b00001, 0b11110],
    [0b00010, 0b00110, 0b01010, 0b10010, 0b11111, 0b00010, 0b00010], [0b11111, 0b10000, 0b11110, 0b00001, 0b00001, 0b10001, 0b01110],
    [0b00110, 0b01000, 0b10000, 0b11110, 0b10001, 0b10001, 0b01110], [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b01000, 0b01000],
    [0b01110, 0b10001, 0b10001, 0b01110, 0b10001, 0b10001, 0b01110], [0b01110, 0b10001, 0b10001, 0b01111, 0b00001, 0b00010, 0b01100]]
private let PIX_HEART: [UInt8] = [0b0110110, 0b1111111, 0b1111111, 0b0111110, 0b0011100, 0b0001000]
private struct PixelGlyph: Shape {
    let rows: [UInt8]; let cols: Int; let dot: CGFloat; let gap: CGFloat; var round: CGFloat = 0.5 // 0.5 = round dots
    func path(in r: CGRect) -> Path {
        var p = Path(); let c = dot * round
        for (y, row) in rows.enumerated() { for x in 0..<cols where row & (UInt8(1) << UInt8(cols - 1 - x)) != 0 {
            p.addRoundedRect(in: CGRect(x: CGFloat(x) * (dot + gap), y: CGFloat(y) * (dot + gap), width: dot, height: dot), cornerSize: CGSize(width: c, height: c)) } }
        return p
    }
}
private struct PixelNumber: View {
    let n: Int
    var dot: CGFloat = 4.2
    var color: Color = ink
    var body: some View {
        let ds = String(max(0, n)).compactMap { $0.wholeNumberValue }, gap = dot * 0.42, cell = dot + gap
        HStack(spacing: cell * 1.15) {
            ForEach(0..<ds.count, id: \.self) { i in
                PixelGlyph(rows: PIX[ds[i]], cols: 5, dot: dot, gap: gap).fill(color).frame(width: cell * 5 - gap, height: cell * 7 - gap)
            }
        }.accessibilityElement().accessibilityLabel(Text("\(n)"))
    }
}
private struct PixelHeart: View {
    var dot: CGFloat = 1.6
    var color: Color = Color(hex: 0xe6809c)
    var body: some View { let gap = dot * 0.22; PixelGlyph(rows: PIX_HEART, cols: 7, dot: dot, gap: gap).fill(color).frame(width: (dot + gap) * 7 - gap, height: (dot + gap) * 6 - gap) }
}
// her day and phase in a soft pill tinted with her phase
private struct PhasePill: View {
    let d: UDay
    var size: CGFloat = 11
    var body: some View {
        Text("\(d.day) · \(d.phn)").font(.system(size: size, weight: .semibold, design: .rounded)).foregroundColor(accent(d.ph)).lineLimit(1).minimumScaleFactor(0.7)
            .padding(.horizontal, 8).padding(.vertical, 3)
            .background(Capsule().fill(accent(d.ph).opacity(0.13)))
    }
}

// sparkles and tiny pixel hearts around the lotus, fixed positions so the widget never flickers
private struct Sparkles: View {
    let c: Color
    let pts: [(CGFloat, CGFloat, CGFloat)]
    var body: some View {
        GeometryReader { g in
            ForEach(0..<pts.count, id: \.self) { i in
                Group {
                    if i % 2 == 1 { PixelHeart(dot: pts[i].2 * 0.26).opacity(0.8) }
                    else { Image(systemName: "sparkle").font(.system(size: pts[i].2, weight: .light)).foregroundColor(c.opacity(0.55)) }
                }.position(x: g.size.width * pts[i].0, y: g.size.height * pts[i].1)
            }
        }.allowsHitTesting(false)
    }
}
private struct Lotus: View {
    let w: CGFloat
    var body: some View {
        Image("lotus").resizable().interpolation(.high).aspectRatio(contentMode: .fit).frame(width: w, height: w * 1.02) // fixed size: a tight layout must not squeeze her lotus
            .shadow(color: Color(hex: 0xe6b1c4).opacity(0.55), radius: 8, y: 2)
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
    var body: some View { Text(t.uppercased()).font(.system(size: 10, weight: .medium, design: .rounded)).tracking(1.2).foregroundColor(ink.opacity(0.5)).lineLimit(1) }
}
// the pearl glass pill with her mode: Slow down, Build, Push, Steady...
private struct ModePill: View {
    let d: UDay
    var size: CGFloat = 12
    var body: some View {
        HStack(spacing: 5) {
            Circle().fill(accent(d.ph)).frame(width: 6, height: 6)
            Text(d.mode).font(.system(size: size, weight: .semibold, design: .rounded)).foregroundColor(ink).lineLimit(1)
        }
        .padding(.horizontal, 9).padding(.vertical, 4)
        .background(Capsule().fill(Color.white.opacity(0.72)))
        .overlay(Capsule().stroke(accent(d.ph).opacity(0.28), lineWidth: 0.6))
    }
}
// when her next period comes ("Period in 16 days", "On your period · day 2"), in the same pearl pill (29 Nov 2026)
private struct PeriodPill: View {
    let d: UDay
    var size: CGFloat = 12
    var body: some View {
        HStack(spacing: 5) {
            Circle().fill(accent("menstrual")).frame(width: 6, height: 6)
            Text(d.sub).font(.system(size: size, weight: .semibold, design: .rounded)).foregroundColor(ink).lineLimit(1).minimumScaleFactor(0.75)
        }
        .padding(.horizontal, 9).padding(.vertical, 4)
        .background(Capsule().fill(Color.white.opacity(0.72)))
        .overlay(Capsule().stroke(accent("menstrual").opacity(0.28), lineWidth: 0.6))
    }
}
private struct Glass<C: View>: View {
    var pad: CGFloat = 11
    @ViewBuilder let content: C
    var body: some View {
        content.padding(pad).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background(RoundedRectangle(cornerRadius: 16, style: .continuous).fill(Color.white.opacity(0.62)))
            .overlay(RoundedRectangle(cornerRadius: 16, style: .continuous).stroke(Color.white.opacity(0.9), lineWidth: 0.7))
    }
}
private struct BigDay: View {
    let d: UDay
    var size: CGFloat = 46
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Eyebrow(t: d.day)
            PixelNumber(n: d.n, dot: size / 10)
            Text(d.phn).font(.system(size: 13, weight: .medium, design: .rounded)).foregroundColor(accent(d.ph)).lineLimit(1).minimumScaleFactor(0.8)
        }
    }
}

// small (29 Nov 2026, her ask): lotus centred on top, then day, phase and when her next period comes, all centred
private struct SmallView: View {
    let d: UDay
    var body: some View {
        ZStack {
            Sparkles(c: accent(d.ph), pts: [(0.14, 0.12, 6), (0.88, 0.1, 7), (0.9, 0.5, 5)])
            VStack(spacing: 0) {
                Lotus(w: 46)
                PixelNumber(n: d.n, dot: 3.2).padding(.top, 4).padding(.bottom, 5)
                PhasePill(d: d, size: 11)
                PeriodPill(d: d, size: 10.5).padding(.top, 4)
            }.multilineTextAlignment(.center).frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }
}

// medium: lotus and day on the left, today's mode, how to be and her tea on the right
private struct MediumView: View {
    let d: UDay
    var body: some View {
        HStack(alignment: .center, spacing: 12) {
            ZStack {
                Sparkles(c: accent(d.ph), pts: [(0.1, 0.1, 6), (0.92, 0.2, 7), (0.06, 0.6, 5)])
                VStack(spacing: 0) {
                    Lotus(w: 58)
                    PixelNumber(n: d.n, dot: 3.5).padding(.top, 4).padding(.bottom, 6)
                    PhasePill(d: d, size: 10.5)
                }
            }.frame(width: 104)
            VStack(alignment: .leading, spacing: 5) {
                Eyebrow(t: d.today)
                PeriodPill(d: d, size: 11)
                Text(d.say ?? d.sub).font(.system(size: 15, weight: .medium, design: .rounded)).foregroundColor(ink).lineLimit(2).minimumScaleFactor(0.75)
                Text(d.tip).font(.system(size: 11, weight: .regular, design: .rounded)).foregroundColor(ink.opacity(0.75)).lineLimit(2).minimumScaleFactor(0.85)
                Spacer(minLength: 0)
            }.frame(maxWidth: .infinity, alignment: .leading)
            if hasCup(d) {
                // her tea, big, with its name under the cup (28 Nov 2026, her ask)
                VStack(spacing: 4) {
                    Spacer(minLength: 0)
                    TeaCup(cup: d.cup, size: 74)
                    Text(d.teaN ?? "").font(.system(size: 12, weight: .medium, design: .rounded)).foregroundColor(ink).multilineTextAlignment(.center).lineLimit(2).minimumScaleFactor(0.7)
                    Spacer(minLength: 0)
                }.frame(width: 82)
            }
        }
    }
}

// large: the whole morning at a glance, lotus on top, then today's card, how she feels, her tea, heads-ups
private struct LargeView: View {
    let d: UDay
    let now: UNow?
    var body: some View {
        ZStack(alignment: .top) {
            Sparkles(c: accent(d.ph), pts: [(0.12, 0.05, 8), (0.88, 0.05, 6), (0.2, 0.2, 5), (0.93, 0.17, 5)])
            VStack(spacing: 7) {
                VStack(spacing: 0) {
                    Lotus(w: 46)
                    HStack(alignment: .center, spacing: 8) {
                        PixelNumber(n: d.n, dot: 3.3)
                        PhasePill(d: d, size: 12)
                    }.padding(.top, 4).padding(.bottom, 4)
                    Text(d.sub).font(.system(size: 11, weight: .regular, design: .rounded)).foregroundColor(ink.opacity(0.6)).lineLimit(1)
                }
                Glass {
                    VStack(alignment: .leading, spacing: 4) {
                        HStack { Eyebrow(t: d.today); Spacer(minLength: 0); ModePill(d: d, size: 11) }
                        Text(d.say ?? d.sub).font(.system(size: 15, weight: .medium, design: .rounded)).foregroundColor(ink).lineLimit(1).minimumScaleFactor(0.8)
                        Text(d.work ?? d.tip).font(.system(size: 12, weight: .regular, design: .rounded)).foregroundColor(ink.opacity(0.75)).lineLimit(2).minimumScaleFactor(0.85)
                    }
                }
                HStack(spacing: 8) {
                    Link(destination: URL(string: "underskin://open#/log")!) {
                        Glass(pad: 10) {
                            VStack(alignment: .leading, spacing: 3) {
                                Eyebrow(t: now?.feelT ?? "How you feel")
                                if let f = now?.feel, !f.isEmpty {
                                    Text(f).font(.system(size: 13, weight: .medium, design: .rounded)).foregroundColor(ink).lineLimit(2).minimumScaleFactor(0.8)
                                } else {
                                    Text(now?.ask ?? "How do you feel today?").font(.system(size: 13, weight: .medium, design: .rounded)).foregroundColor(ink).lineLimit(2).minimumScaleFactor(0.8)
                                    Text(now?.check ?? "Tap to check in").font(.system(size: 10, weight: .regular, design: .rounded)).foregroundColor(accent(d.ph)).lineLimit(1)
                                }
                            }
                        }
                    }
                    Link(destination: URL(string: "underskin://open#/do/tea")!) {
                        Glass(pad: 10) {
                            if hasCup(d) {
                                VStack(spacing: 2) {
                                    TeaCup(cup: d.cup, size: 72)
                                    Text(d.teaN ?? "").font(.system(size: 13, weight: .medium, design: .rounded)).foregroundColor(ink).multilineTextAlignment(.center).lineLimit(1).minimumScaleFactor(0.7)
                                }.frame(maxWidth: .infinity)
                            } else {
                                VStack(alignment: .leading, spacing: 3) {
                                    Text(d.tea ?? "").font(.system(size: 13, weight: .medium, design: .rounded)).foregroundColor(ink).lineLimit(1).minimumScaleFactor(0.75)
                                    Text(d.teaWhy ?? "").font(.system(size: 10, weight: .regular, design: .rounded)).foregroundColor(ink.opacity(0.65)).lineLimit(2).minimumScaleFactor(0.85)
                                }
                            }
                        }
                    }
                }.fixedSize(horizontal: false, vertical: true)
                if let al = now?.alerts, !al.isEmpty {
                    VStack(alignment: .leading, spacing: 3) {
                        Eyebrow(t: now?.headsT ?? "Heads-up")
                        ForEach(0..<min(al.count, 2), id: \.self) { i in
                            Text(al[i]).font(.system(size: 12, weight: .regular, design: .rounded)).foregroundColor(ink).lineLimit(1).minimumScaleFactor(0.8)
                        }
                    }.frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 4)
                } else if let mv = d.move, let ez = d.ease {
                    // no heads-up today: how to move and what to go easy on
                    HStack(alignment: .top, spacing: 8) {
                        VStack(alignment: .leading, spacing: 2) {
                            Eyebrow(t: d.moveT ?? "Move")
                            Text(mv).font(.system(size: 12, weight: .medium, design: .rounded)).foregroundColor(ink).lineLimit(1).minimumScaleFactor(0.8)
                        }.frame(maxWidth: .infinity, alignment: .leading)
                        VStack(alignment: .leading, spacing: 2) {
                            Eyebrow(t: d.easeT ?? "Go easy on")
                            Text(ez).font(.system(size: 12, weight: .medium, design: .rounded)).foregroundColor(ink).lineLimit(1).minimumScaleFactor(0.8)
                        }.frame(maxWidth: .infinity, alignment: .leading)
                    }.padding(.horizontal, 6)
                }
                Spacer(minLength: 0)
            }
        }
    }
}

struct DayWidgetView: View {
    @Environment(\.widgetFamily) var family
    let e: DayEntry
    var body: some View {
        if let d = e.day {
            switch family {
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
                MediumView(d: d).widgetBack(Mist(ph: d.ph))
            case .systemLarge:
                LargeView(d: d, now: e.now).widgetBack(Mist(ph: d.ph))
            default:
                SmallView(d: d).widgetBack(Mist(ph: d.ph))
            }
        } else {
            switch family {
            case .accessoryCircular, .accessoryRectangular, .accessoryInline:
                Text("Underskin").widgetBack(Color.clear)
            default:
                VStack(alignment: .leading, spacing: 6) {
                    Lotus(w: 70)
                    Spacer(minLength: 0)
                    Text(e.empty).font(.system(size: 14, weight: .medium, design: .rounded)).foregroundColor(ink).lineLimit(3)
                }.frame(maxWidth: .infinity, alignment: .leading).widgetBack(Mist(ph: "luteal"))
            }
        }
    }
}

@main
struct DayWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "UTSDay", provider: DayProvider()) { e in DayWidgetView(e: e) }
            .configurationDisplayName("Underskin")
            .description("Your day, your phase, how to be today and your tea.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}
