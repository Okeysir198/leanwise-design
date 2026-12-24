import {
  ArmchairIcon, LampDeskIcon, LibraryBigIcon,
  BookOpenIcon, CameraIcon, ChartColumnIcon, ClipboardCheckIcon, ClipboardListIcon, CreditCardIcon, FileInputIcon, FileTextIcon, GaugeIcon, GlobeIcon,
  HandshakeIcon, HomeIcon, KanbanIcon, LayoutDashboardIcon, ListChecksIcon, MessageSquareIcon, PackageIcon, PlayIcon, PlusIcon,
  RefreshCwIcon, ScanLineIcon, SettingsIcon, SlidersHorizontalIcon, TimerIcon, UserCheckIcon, UsersIcon, WrenchIcon,
} from "lucide-react"

/* Every text is [English, Vietnamese]. */
export const COMPANY = { name: "Nội thất Minh Họa", short: "MH" }
export const USER = { name: "Nguyễn Thu Lan", initials: "TL", email: "lan.nguyen@example.com" }

const SETTINGS = { id: "settings", title: ["Settings", "Cài đặt"], icon: SettingsIcon }
const REPORTS = { id: "reports", title: ["Reports", "Báo cáo"], icon: ChartColumnIcon }
const PEOPLE = { id: "people", title: ["People", "Người dùng"], icon: UsersIcon }

/* Who works in the company, and the roles: id, name, what it may do. */
export const MEMBERS = [
  { ...USER, role: "admin" },
  { name: "Trần Quốc Bảo", initials: "QB", email: "bao.tran@example.com", role: "admin" },
  { name: "Lê Minh Châu", initials: "MC", email: "chau.le@example.com", role: "work" },
  { email: "dung.pham@example.com", role: "work", waiting: true },
]
export const ROLES = {
  chat: [
    ["admin", ["Admin", "Quản trị"], ["People, plan and payment, deleting a website, closing the account.", "Người dùng, gói và thanh toán, xóa website, đóng tài khoản."]],
    ["work", ["Editor", "Biên tập"], ["Websites, answers and contact requests.", "Website, câu trả lời và khách cần liên hệ."]],
  ],
  other: [
    ["admin", ["Admin", "Quản trị"], ["People and settings of the company.", "Người dùng và cài đặt của công ty."]],
    ["work", ["Member", "Thành viên"], ["The daily work in the app.", "Công việc hằng ngày trong ứng dụng."]],
  ],
}

export const APPS = {
  chat: {
    name: "LeanWise Chat", action: { label: ["Add website", "Thêm website"], icon: PlusIcon },
    line: ["Your website answers, day and night.", "Website của bạn trả lời cả ngày lẫn đêm."],
    pages: [
      { id: "websites", title: ["Websites", "Website"], icon: GlobeIcon, tab: true },
      { id: "conversations", title: ["Conversations", "Hội thoại"], icon: MessageSquareIcon, tab: true },
      { id: "contacts", title: ["Contacts", "Khách cần liên hệ"], icon: HandshakeIcon, badge: 5, tab: true, short: ["Contacts", "Khách"] },
      { id: "answers", title: ["Answers", "Câu trả lời"], icon: BookOpenIcon, tab: true },
      { id: "plan", title: ["Plan and billing", "Gói và thanh toán"], icon: CreditCardIcon },
      REPORTS, PEOPLE, SETTINGS,
    ],
    board: {
      now: (n) => [`${n} people wait for a reply`, `${n} khách đang chờ trả lời`], from: "wait", go: "contacts", button: ["See who", "Xem khách"],
      title: ["Conversations today", "Hội thoại hôm nay"], cell: ["Conversation", "Hội thoại"], first: 611,
      names: { done: ["Answered", "Đã trả lời"], wait: ["Needs a person", "Chờ người"], alert: ["No answer", "Chưa rõ"] },
      counts: [31, 5, 2],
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
      REPORTS, { ...PEOPLE, icon: UserCheckIcon }, SETTINGS,
    ],
    board: {
      now: (n) => [`${n} people have not checked in`, `${n} người chưa chấm công`], from: "wait", go: "team", button: ["See who", "Xem danh sách"],
      title: ["People on shift now", "Người trong ca này"], cell: ["Person", "Người"], first: 1,
      names: { done: ["At work", "Đang làm"], wait: ["Not checked in", "Chưa chấm công"], alert: ["Absent", "Vắng mặt"] },
      counts: [41, 4, 3],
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
      REPORTS, PEOPLE, SETTINGS,
    ],
    board: {
      now: (n) => [`${n} inspections wait for your approval`, `${n} phiếu kiểm chờ bạn duyệt`], from: "wait", go: "approvals", button: ["Open approvals", "Mở phê duyệt"],
      title: ["Lots this week", "Các lô tuần này"], cell: ["Lot", "Lô"], first: 2380,
      names: { done: ["Passed", "Đạt"], wait: ["Waiting", "Chờ duyệt"], alert: ["Failed", "Không đạt"] },
      counts: [34, 4, 2],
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
      { id: "studies", title: ["Studies", "Nghiên cứu"], icon: PlayIcon, tab: true },
      { id: "review", title: ["To review", "Cần xem lại"], icon: ClipboardCheckIcon, badge: 2, tab: true, short: ["Review", "Xem lại"] },
      { id: "balance", title: ["Line balancing", "Cân bằng chuyền"], icon: GaugeIcon, tab: true, short: ["Balance", "Cân bằng"] },
      { id: "stations", title: ["Stations", "Trạm làm việc"], icon: WrenchIcon, tab: true, short: ["Stations", "Trạm"] },
      REPORTS, PEOPLE, SETTINGS,
    ],
    board: {
      now: (n) => [`${n} stations are slower than the line`, `${n} trạm chậm hơn nhịp chuyền`], from: "alert", go: "balance", button: ["Balance the line", "Cân bằng chuyền"],
      title: ["Stations on the line", "Các trạm trên chuyền"], cell: ["Station", "Trạm"], first: 1,
      names: { done: ["In time", "Kịp nhịp"], wait: ["Close to the limit", "Sát giới hạn"], alert: ["Too slow", "Quá chậm"] },
      counts: [13, 3, 2],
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
      { id: "overview", title: ["Overview", "Tổng quan"], icon: LayoutDashboardIcon, tab: true },
      { id: "board", title: ["CAPA board", "Bảng CAPA"], icon: KanbanIcon, badge: 2, tab: true, short: ["CAPA", "CAPA"] },
      { id: "problems", title: ["Problem reports", "Báo cáo lỗi"], icon: ClipboardListIcon, tab: true, short: ["Problems", "Lỗi"] },
      { id: "setup", title: ["Set up", "Thiết lập"], icon: SlidersHorizontalIcon, tab: true },
      REPORTS, PEOPLE, SETTINGS,
    ],
    board: {
      now: (n) => [`${n} actions are late`, `${n} việc đã trễ hạn`], from: "alert", go: "board", button: ["Open the board", "Mở bảng CAPA"],
      title: ["Problems this quarter", "Lỗi trong quý này"], cell: ["Problem", "Lỗi"], first: 108,
      names: { done: ["Closed with proof", "Đã đóng"], wait: ["Being fixed", "Đang khắc phục"], alert: ["Late", "Trễ hạn"] },
      counts: [23, 7, 2],
    },
    list: ["Needs you now", "Cần bạn xử lý"],
    rows: [
      [null, ["Table legs crack at the joint", "Chân bàn nứt tại mối ghép"], ["Approve the cause", "Duyệt nguyên nhân"], "bad", ["2 days late", "Trễ 2 ngày"]],
      [null, ["Wrong label on export cartons", "Sai nhãn trên thùng xuất khẩu"], ["Add evidence", "Thêm bằng chứng"], "warn", ["Due today", "Hạn hôm nay"]],
      [null, ["Paint peels on cabinet doors", "Sơn bong trên cánh tủ"], ["30-day check", "Kiểm lại sau 30 ngày"], "info", ["Checking", "Đang kiểm lại"]],
    ],
  },
}

/* The report page. share: number, name, what it is made of. stats: name, number, unit, change, way, good or bad, last values.
   rows: name, count, share, change, way, good or bad. */
const REPORT = {
  chat: {
    share: [82, ["Answered on its own", "Tự trả lời"], ["31 of 38 conversations", "31 trong 38 hội thoại"]],
    stats: [
      [MessageSquareIcon, ["Conversations", "Hội thoại"], "38", null, ["9 more", "thêm 9"], "up", "good", [18, 22, 20, 27, 25, 29, 38]],
      [HandshakeIcon, ["People to call", "Khách cần liên hệ"], "5", null, ["2 more", "thêm 2"], "up", "good", [2, 1, 3, 2, 4, 3, 5]],
      [BookOpenIcon, ["No answer found", "Chưa có câu trả lời"], "2", null, ["3 fewer", "bớt 3"], "down", "good", [7, 6, 8, 6, 4, 5, 2]],
      [TimerIcon, ["Time to answer", "Thời gian trả lời"], "2", ["s", "giây"], ["No change", "Không đổi"], "same", "even", [2, 3, 2, 2, 3, 2, 2]],
    ],
    head: [["By topic", "Theo chủ đề"], ["Topic", "Chủ đề"], ["Conversations", "Hội thoại"], ["Answered", "Đã trả lời"]],
    rows: [[["Prices", "Giá"], 14, 93, ["2", "2"], "up", "good"], [["Delivery", "Giao hàng"], 11, 91, ["5", "5"], "up", "good"], [["Opening hours", "Giờ mở cửa"], 7, 100, ["0", "0"], "same", "even"], [["Repairs", "Bảo hành"], 6, 33, ["8", "8"], "down", "bad"]],
  },
  time: {
    share: [85, ["At work now", "Đang có mặt"], ["41 of 48 people", "41 trong 48 người"]],
    stats: [
      [TimerIcon, ["Hours this week", "Giờ công tuần này"], "1.920", null, ["40 more", "thêm 40"], "up", "even", [1840, 1860, 1850, 1890, 1870, 1880, 1920]],
      [UserCheckIcon, ["Late arrivals", "Đi trễ"], "6", null, ["4 fewer", "bớt 4"], "down", "good", [12, 11, 13, 9, 10, 10, 6]],
      [ClipboardListIcon, ["Overtime", "Làm thêm"], "52", ["h", "giờ"], ["12 more", "thêm 12"], "up", "bad", [30, 34, 31, 38, 36, 40, 52]],
      [FileInputIcon, ["Open requests", "Đơn đang chờ"], "2", null, ["No change", "Không đổi"], "same", "even", [2, 3, 2, 4, 3, 2, 2]],
    ],
    head: [["By team", "Theo tổ"], ["Team", "Tổ"], ["People", "Người"], ["At work", "Có mặt"]],
    rows: [[["Sanding", "Chà nhám"], 14, 93, ["7", "7"], "up", "good"], [["Assembly", "Lắp ráp"], 16, 94, ["0", "0"], "same", "even"], [["Paint", "Sơn"], 10, 80, ["2", "2"], "up", "good"], [["Packing", "Đóng gói"], 8, 63, ["12", "12"], "down", "bad"]],
  },
  inspect: {
    share: [94, ["Pass rate", "Tỷ lệ đạt"], ["34 of 36 lots", "34 trong 36 lô"]],
    stats: [
      [PackageIcon, ["Lots inspected", "Lô đã kiểm"], "36", null, ["6 more", "thêm 6"], "up", "good", [22, 25, 24, 30, 28, 30, 36]],
      [ClipboardCheckIcon, ["Failed", "Không đạt"], "2", null, ["3 fewer", "bớt 3"], "down", "good", [6, 5, 7, 4, 6, 5, 2]],
      [TimerIcon, ["Time to approve", "Thời gian duyệt"], "1,8", ["h", "giờ"], ["0,6 longer", "lâu hơn 0,6"], "up", "bad", [1.1, 1.3, 1.2, 1.4, 1.1, 1.2, 1.8]],
      [ListChecksIcon, ["Waiting", "Chờ duyệt"], "4", null, ["No change", "Không đổi"], "same", "even", [3, 5, 4, 2, 5, 4, 4]],
    ],
    head: [["By product", "Theo sản phẩm"], ["Product", "Sản phẩm"], ["Lots", "Số lô"], ["Passed", "Đạt"]],
    rows: [[["Oak chair", "Ghế gỗ sồi"], 13, 100, ["4", "4"], "up", "good"], [["Bookshelf", "Kệ sách"], 10, 100, ["0", "0"], "same", "even"], [["Side table", "Bàn phụ"], 8, 88, ["3", "3"], "up", "good"], [["Drawer cabinet", "Tủ ngăn kéo"], 5, 80, ["15", "15"], "down", "bad"]],
  },
  vision: {
    share: [72, ["Line balance", "Cân bằng chuyền"], ["One piece every 45 s", "45 giây một sản phẩm"]],
    stats: [
      [WrenchIcon, ["Slow stations", "Trạm quá chậm"], "2", null, ["1 fewer", "bớt 1"], "down", "good", [5, 4, 4, 3, 4, 3, 2]],
      [TimerIcon, ["Longest cycle", "Chu kỳ dài nhất"], "51", ["s", "giây"], ["3 shorter", "nhanh hơn 3"], "down", "good", [62, 60, 58, 57, 55, 54, 51]],
      [GaugeIcon, ["Waiting time", "Thời gian chờ"], "11", "%", ["2 more", "thêm 2"], "up", "bad", [8, 9, 8, 10, 9, 9, 11]],
      [PlayIcon, ["Studies", "Nghiên cứu"], "14", null, ["5 more", "thêm 5"], "up", "good", [4, 6, 5, 8, 7, 9, 14]],
    ],
    head: [["By station", "Theo trạm"], ["Station", "Trạm"], ["Seconds", "Giây"], ["Load", "Tải"]],
    rows: [[["Sanding", "Chà nhám"], 41, 91, ["2", "2"], "up", "good"], [["Gluing", "Dán keo"], 36, 80, ["0", "0"], "same", "even"], [["Packing", "Đóng gói"], 33, 73, ["6", "6"], "up", "good"], [["Drawer assembly", "Lắp ngăn kéo"], 51, 100, ["9", "9"], "up", "bad"]],
  },
  quality: {
    share: [72, ["Closed with proof", "Đóng có bằng chứng"], ["23 of 32 problems", "23 trong 32 lỗi"]],
    stats: [
      [ClipboardListIcon, ["New problems", "Lỗi mới"], "8", null, ["3 fewer", "bớt 3"], "down", "good", [14, 12, 13, 11, 12, 11, 8]],
      [TimerIcon, ["Late", "Trễ hạn"], "2", null, ["1 more", "thêm 1"], "up", "bad", [1, 0, 1, 2, 1, 1, 2]],
      [ClipboardCheckIcon, ["Days to close", "Số ngày để đóng"], "12", null, ["4 fewer", "bớt 4"], "down", "good", [21, 19, 20, 17, 18, 16, 12]],
      [RefreshCwIcon, ["Came back", "Lặp lại"], "1", null, ["2 fewer", "bớt 2"], "down", "good", [4, 3, 4, 3, 2, 3, 1]],
    ],
    head: [["By cause", "Theo nguyên nhân"], ["Cause", "Nguyên nhân"], ["Problems", "Số lỗi"], ["Closed", "Đã đóng"]],
    rows: [[["Material", "Vật liệu"], 12, 83, ["6", "6"], "up", "good"], [["Machine setting", "Cài đặt máy"], 9, 78, ["0", "0"], "same", "even"], [["Working method", "Cách làm"], 7, 71, ["3", "3"], "up", "good"], [["Wrong label", "Sai nhãn"], 4, 25, ["10", "10"], "down", "bad"]],
  },
}
for (const id in APPS) APPS[id].report = REPORT[id]

/* The cells of an app's board: finished work in order, the trouble spread through it, what waits at the end. */
export function cellsOf(app, x) {
  const b = app.board
  const [done, wait, alert] = b.counts
  const n = done + wait + alert
  const bad = new Set(Array.from({ length: alert }, (_, k) => Math.floor(((k + 0.6) * (n - wait)) / alert)))
  return Array.from({ length: n }, (_, i) => {
    const tone = bad.has(i) ? "alert" : i >= n - wait ? "wait" : "done"
    return { tone, label: `${x(b.cell)} ${b.first + i}: ${x(b.names[tone])}` }
  })
}

/* The screens of the switch: id, name, and what to try there. */
export const SCREENS = [
  ["In the app", [
    ["home", "Start page", "Move over the cells. Open a row in the list or the user picture."],
    ["reports", "Reports", "Statistic cards and a table: one filled card, four white ones."],
    ["people", "People", "Invite someone, change a role, remove a person. Chat has admins and editors."],
    ["settings", "Company", "Name, tax code and the customer number, which only LeanWise sets. Closing the account asks first."],
    ["buttons", "Buttons", "The kinds side by side, and where they stand. Move over them, or go through them with the Tab key."],
    ["cards", "Cards", "One calm surface, and the whole card opens the page. Buttons only where something waits for a decision."],
    ["menu", "Menu open", "Phone: the full-screen menu. Computer: the user menu."],
  ]],
  ["Sign in", [
    ["signin", "Sign-in page", "One door for everyone. The address shown is a member; type another one to arrive as someone new."],
    ["code", "Enter the code", "Type any 6 digits. 111111 shows the wrong-code message."],
    ["password", "With password (variant)", "For the apps that already have usernames, and a company that has switched passwords on. One field takes both."],
  ]],
  ["New here", [
    ["newco", "New company or person", "One question, then straight into an empty app."],
    ["invite", "Join by invitation", "The invited address is fixed."],
  ]],
  ["Errors", [
    ["err-provider", "Google did not work", "The other two ways stay open."],
    ["err-code", "Wrong code", "Typing again clears the message."],
    ["err-many", "Too many tries", "The code boxes are locked."],
    ["err-password", "Wrong password", "It never says which of the two was wrong."],
    ["err-member", "Already in a company", "One person, one company. In Chat they close their own account first, then accept."],
    ["err-invite", "Invitation expired", "The way out is to ask for a new one."],
  ]],
]
