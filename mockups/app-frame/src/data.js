import {
  ArmchairIcon, LampDeskIcon, LibraryBigIcon,
  BookOpenIcon, CameraIcon, ClipboardCheckIcon, ClipboardListIcon, CreditCardIcon, FileInputIcon, FileTextIcon, GaugeIcon, GlobeIcon,
  HandshakeIcon, HomeIcon, KanbanIcon, LayoutDashboardIcon, ListChecksIcon, MessageSquareIcon, PackageIcon, PlayIcon, PlusIcon,
  RefreshCwIcon, ScanLineIcon, SettingsIcon, SlidersHorizontalIcon, TimerIcon, UserCheckIcon, UsersIcon, WrenchIcon,
} from "lucide-react"

/* Every text is [English, Vietnamese]. */
export const COMPANIES = [
  { id: "minh", name: "Nội thất Minh Họa", short: "MH", sites: 3, role: ["Administrator", "Quản trị viên"] },
  { id: "vidu", name: "Bao bì Ví Dụ", short: "VD", sites: 1, role: ["Member", "Thành viên"] },
  { id: "thu", name: "Cơ khí Thử Nghiệm", short: "TN", sites: 2, role: ["Member", "Thành viên"], pending: true },
]
export const USER = { name: "Nguyễn Thu Lan", initials: "TL", email: "lan.nguyen@example.com" }

const SETTINGS = { id: "settings", title: ["Settings", "Cài đặt"], icon: SettingsIcon }
const PEOPLE = { id: "people", title: ["People", "Người dùng"], icon: UsersIcon }

export const APPS = {
  chat: {
    name: "LeanWise Chat", action: { label: ["Add website", "Thêm website"], icon: PlusIcon },
    line: ["Your website answers, day and night.", "Website của bạn trả lời cả ngày lẫn đêm."],
    pages: [
      { id: "websites", title: ["Websites", "Website"], icon: GlobeIcon },
      { id: "conversations", title: ["Conversations", "Hội thoại"], icon: MessageSquareIcon },
      { id: "contacts", title: ["Contacts", "Khách cần liên hệ"], icon: HandshakeIcon, badge: 5 },
      { id: "answers", title: ["Answers", "Câu trả lời"], icon: BookOpenIcon },
      { id: "plan", title: ["Plan and billing", "Gói và thanh toán"], icon: CreditCardIcon },
      PEOPLE, SETTINGS,
    ],
    board: {
      now: (n) => [`${n} people wait for a reply`, `${n} khách đang chờ trả lời`], from: "wait", go: "contacts", button: ["See who", "Xem khách"],
      title: ["Conversations today", "Hội thoại hôm nay"], cell: ["Conversation", "Hội thoại"], first: 611,
      names: { done: ["Answered", "Đã trả lời"], wait: ["Needs a person", "Cần người trả lời"], alert: ["No answer found", "Chưa có câu trả lời"] },
      counts: { minh: [31, 5, 2], vidu: [12, 2, 1] },
    },
    list: ["Your websites", "Website của bạn"],
    rows: [
      [null, "minhhoa.example", ["Read again this morning", "Đọc lại sáng nay"], "ok", ["Live", "Đang chạy"]],
      [null, "showroom.minhhoa.example", ["Not installed yet", "Chưa cài đặt"], "warn", ["To install", "Cần cài đặt"]],
      [null, "tuyendung.minhhoa.example", ["Reading 24 pages", "Đang đọc 24 trang"], "info", ["Reading", "Đang đọc"]],
    ],
  },
  time: {
    name: "LeanWise Time", action: { label: ["Check in", "Chấm công"], icon: UserCheckIcon },
    line: ["Hours both sides agree on.", "Giờ công hai bên cùng đồng ý."],
    pages: [
      { id: "today", title: ["Today", "Hôm nay"], icon: TimerIcon, tab: true },
      { id: "timesheet", title: ["Timesheet", "Bảng công"], icon: ClipboardListIcon, tab: true },
      { id: "requests", title: ["Requests", "Đơn từ"], icon: FileInputIcon, badge: 2, tab: true },
      { id: "team", title: ["Team", "Quản lý"], icon: UsersIcon, tab: true },
      { id: "match", title: ["Reconciliation", "Đối soát"], icon: ListChecksIcon },
      { ...PEOPLE, icon: UserCheckIcon }, SETTINGS,
    ],
    board: {
      now: (n) => [`${n} people have not checked in`, `${n} người chưa chấm công`], from: "wait", go: "team", button: ["See who", "Xem danh sách"],
      title: ["People on shift now", "Người trong ca này"], cell: ["Person", "Người"], first: 1,
      names: { done: ["At work", "Đang làm"], wait: ["Not checked in", "Chưa chấm công"], alert: ["Absent", "Vắng mặt"] },
      counts: { minh: [41, 4, 3], vidu: [16, 1, 1] },
    },
    list: ["Your last days", "Những ngày gần đây"],
    rows: [
      [null, ["Today", "Hôm nay"], ["In at 07:52", "Vào lúc 07:52"], "info", ["Working", "Đang làm"]],
      [null, ["Wednesday 23 December", "Thứ Tư 23/12"], ["07:55 to 17:04", "07:55 đến 17:04"], "ok", ["Complete", "Đủ công"]],
      [null, ["Tuesday 22 December", "Thứ Ba 22/12"], ["In at 07:49, no check-out", "Vào 07:49, thiếu giờ ra"], "warn", ["To correct", "Cần sửa"]],
    ],
  },
  inspect: {
    name: "LeanWise Inspect", action: { label: ["New inspection", "Kiểm tra mới"], icon: PlusIcon },
    line: ["Every lot checked, every result proven.", "Lô nào cũng kiểm, kết quả nào cũng có bằng chứng."],
    pages: [
      { id: "home", title: ["Home", "Trang chính"], icon: HomeIcon, tab: true },
      { id: "scan", title: ["Scan", "Quét mã"], icon: ScanLineIcon, tab: true },
      { id: "inspections", title: ["Inspections", "Phiếu kiểm"], icon: ClipboardCheckIcon, tab: true },
      { id: "sync", title: ["Sync", "Đồng bộ"], icon: RefreshCwIcon, tab: true },
      { id: "approvals", title: ["Approvals", "Phê duyệt"], icon: ListChecksIcon, badge: 4 },
      { id: "checklists", title: ["Checklists", "Biểu mẫu"], icon: FileTextIcon },
      { id: "catalogue", title: ["Catalogue", "Danh mục"], icon: PackageIcon },
      PEOPLE, SETTINGS,
    ],
    board: {
      now: (n) => [`${n} inspections wait for your approval`, `${n} phiếu kiểm chờ bạn duyệt`], from: "wait", go: "approvals", button: ["Open approvals", "Mở phê duyệt"],
      title: ["Lots this week", "Các lô tuần này"], cell: ["Lot", "Lô"], first: 2380,
      names: { done: ["Passed", "Đạt"], wait: ["Waiting", "Chờ duyệt"], alert: ["Failed", "Không đạt"] },
      counts: { minh: [34, 4, 2], vidu: [13, 1, 1] },
    },
    list: ["Latest inspections", "Phiếu kiểm mới nhất"],
    rows: [
      [ArmchairIcon, ["Lot 2418, oak chair", "Lô 2418, ghế gỗ sồi"], ["Factory 1, 09:40", "Nhà máy 1, 09:40"], "ok", ["Passed", "Đạt"]],
      [LampDeskIcon, ["Lot 2417, side table", "Lô 2417, bàn phụ"], ["Factory 2, 08:15", "Nhà máy 2, 08:15"], "bad", ["Failed", "Không đạt"]],
      [LibraryBigIcon, ["Lot 2416, bookshelf", "Lô 2416, kệ sách"], ["Factory 1, yesterday", "Nhà máy 1, hôm qua"], "warn", ["To approve", "Chờ duyệt"]],
    ],
  },
  vision: {
    name: "LeanWise Vision", action: { label: ["New study", "Đo mới"], icon: CameraIcon },
    line: ["From a phone video to a balanced line.", "Từ video điện thoại đến chuyền cân bằng."],
    pages: [
      { id: "studies", title: ["Studies", "Nghiên cứu"], icon: PlayIcon },
      { id: "review", title: ["To review", "Cần xem lại"], icon: ClipboardCheckIcon, badge: 2 },
      { id: "balance", title: ["Line balancing", "Cân bằng chuyền"], icon: GaugeIcon },
      { id: "stations", title: ["Stations", "Trạm làm việc"], icon: WrenchIcon },
      PEOPLE, SETTINGS,
    ],
    board: {
      now: (n) => [`${n} stations are slower than the line`, `${n} trạm chậm hơn nhịp chuyền`], from: "alert", go: "balance", button: ["Balance the line", "Cân bằng chuyền"],
      title: ["Stations on the line", "Các trạm trên chuyền"], cell: ["Station", "Trạm"], first: 1,
      names: { done: ["In time", "Kịp nhịp"], wait: ["Close to the limit", "Sát giới hạn"], alert: ["Too slow", "Quá chậm"] },
      counts: { minh: [13, 3, 2], vidu: [6, 1, 2] },
    },
    list: ["Latest studies", "Nghiên cứu mới nhất"],
    rows: [
      [null, ["Station 4, drawer assembly", "Trạm 4, lắp ngăn kéo"], ["5 cycles, 48 s", "5 chu kỳ, 48 giây"], "warn", ["To review", "Cần xem lại"]],
      [null, ["Station 2, sanding", "Trạm 2, chà nhám"], ["4 cycles, 41 s", "4 chu kỳ, 41 giây"], "ok", ["Certified", "Đã xác nhận"]],
      [null, ["Station 7, packing", "Trạm 7, đóng gói"], ["Video uploaded", "Đã tải video lên"], "info", ["Measuring", "Đang đo"]],
    ],
  },
  quality: {
    name: "LeanWise Quality", action: { label: ["Report problem", "Báo lỗi"], icon: CameraIcon },
    line: ["A problem is closed when there is proof.", "Lỗi chỉ được đóng khi có bằng chứng."],
    pages: [
      { id: "overview", title: ["Overview", "Tổng quan"], icon: LayoutDashboardIcon },
      { id: "board", title: ["CAPA board", "Bảng CAPA"], icon: KanbanIcon, badge: 2 },
      { id: "problems", title: ["Problem reports", "Báo cáo lỗi"], icon: ClipboardListIcon },
      { id: "setup", title: ["Set up", "Thiết lập"], icon: SlidersHorizontalIcon },
      PEOPLE, SETTINGS,
    ],
    board: {
      now: (n) => [`${n} actions are late`, `${n} việc đã trễ hạn`], from: "alert", go: "board", button: ["Open the board", "Mở bảng CAPA"],
      title: ["Problems this quarter", "Lỗi trong quý này"], cell: ["Problem", "Lỗi"], first: 108,
      names: { done: ["Closed with proof", "Đã đóng"], wait: ["Being fixed", "Đang khắc phục"], alert: ["Late", "Trễ hạn"] },
      counts: { minh: [23, 7, 2], vidu: [7, 2, 2] },
    },
    list: ["Needs you now", "Cần bạn xử lý"],
    rows: [
      [null, ["Table legs crack at the joint", "Chân bàn nứt tại mối ghép"], ["Approve the cause", "Duyệt nguyên nhân"], "bad", ["2 days late", "Trễ 2 ngày"]],
      [null, ["Wrong label on export cartons", "Sai nhãn trên thùng xuất khẩu"], ["Add evidence", "Thêm bằng chứng"], "warn", ["Due today", "Hạn hôm nay"]],
      [null, ["Paint peels on cabinet doors", "Sơn bong trên cánh tủ"], ["30-day check", "Kiểm lại sau 30 ngày"], "info", ["Checking", "Đang kiểm lại"]],
    ],
  },
}

/* The cells of an app's board: finished work in order, the trouble spread through it, what waits at the end. */
export function cellsOf(app, co, x) {
  const b = app.board
  const [done, wait, alert] = b.counts[co] ?? b.counts.minh
  const n = done + wait + alert
  const bad = new Set(Array.from({ length: alert }, (_, k) => Math.floor(((k + 0.6) * (n - wait)) / alert)))
  return Array.from({ length: n }, (_, i) => {
    const tone = bad.has(i) ? "alert" : i >= n - wait ? "wait" : "done"
    return { tone, label: `${x(b.cell)} ${b.first + i}: ${x(b.names[tone])}` }
  })
}

/* The screens of the switch: id, name, and what to try there. */
export const SCREENS = [
  ["Website", [
    ["site", "New first impression", "A proposal for leanwise.ai. Move over the cells on the right."],
  ]],
  ["In the app", [
    ["home", "Start page", "Move over the cells. Open a row in the list, the company or the user picture."],
    ["menu", "Menu open", "Phone: the full-screen menu. Computer: the user menu."],
    ["switcher", "Company switcher open", "Pick another company. One is still waiting for approval."],
  ]],
  ["Sign in", [
    ["signin", "Sign-in page", "Google and Microsoft go straight on. The email button asks for a code."],
    ["code", "Enter the code", "Type any 6 digits. 111111 shows the wrong-code message."],
    ["password", "With password (variant)", "Only for a company that has switched passwords on."],
    ["choose", "Choose a company", "Only for people in more than one company."],
  ]],
  ["Sign up", [
    ["newco", "New company", "Send the form to see the waiting page."],
    ["pending", "Waiting for approval", "What the person sees until we approve the company."],
    ["invite", "Join by invitation", "The invited address is fixed."],
  ]],
  ["Errors", [
    ["err-provider", "Google did not work", "The other two ways stay open."],
    ["err-code", "Wrong code", "Typing again clears the message."],
    ["err-many", "Too many tries", "The code boxes are locked."],
    ["err-password", "Wrong password", "It never says which of the two was wrong."],
    ["err-nocompany", "No company for this person", "Signed in, but not a member anywhere."],
    ["err-invite", "Invitation expired", "The way out is to ask for a new one."],
  ]],
]
