import {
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
    line: ["A chat assistant for your website", "Trợ lý chat cho website của bạn"],
    pages: [
      { id: "websites", title: ["Websites", "Website"], icon: GlobeIcon },
      { id: "conversations", title: ["Conversations", "Hội thoại"], icon: MessageSquareIcon },
      { id: "contacts", title: ["Contacts", "Khách cần liên hệ"], icon: HandshakeIcon, badge: 5 },
      { id: "answers", title: ["Answers", "Câu trả lời"], icon: BookOpenIcon },
      { id: "plan", title: ["Plan and billing", "Gói và thanh toán"], icon: CreditCardIcon },
      PEOPLE, SETTINGS,
    ],
    stats: [["38", ["Conversations today", "Hội thoại hôm nay"]], ["5", ["Contacts to call back", "Khách cần liên hệ"]], ["2", ["Questions without an answer", "Câu hỏi chưa trả lời được"]]],
    list: ["Your websites", "Website của bạn"],
    rows: [
      ["minhhoa.example", ["Read again this morning", "Đọc lại sáng nay"], "ok", ["Live", "Đang chạy"]],
      ["showroom.minhhoa.example", ["Not installed yet", "Chưa cài đặt"], "warn", ["To install", "Cần cài đặt"]],
      ["tuyendung.minhhoa.example", ["Reading 24 pages", "Đang đọc 24 trang"], "info", ["Reading", "Đang đọc"]],
    ],
  },
  time: {
    name: "LeanWise Time", action: { label: ["Check in", "Chấm công"], icon: UserCheckIcon },
    line: ["Hours recorded, checked and agreed", "Ghi, kiểm và chốt giờ công"],
    pages: [
      { id: "today", title: ["Today", "Hôm nay"], icon: TimerIcon, tab: true },
      { id: "timesheet", title: ["Timesheet", "Bảng công"], icon: ClipboardListIcon, tab: true },
      { id: "requests", title: ["Requests", "Đơn từ"], icon: FileInputIcon, badge: 2, tab: true },
      { id: "team", title: ["Team", "Quản lý"], icon: UsersIcon, tab: true },
      { id: "match", title: ["Reconciliation", "Đối soát"], icon: ListChecksIcon },
      { ...PEOPLE, icon: UserCheckIcon }, SETTINGS,
    ],
    stats: [["31,5", ["Hours this week", "Giờ công tuần này"]], ["3,0", ["Overtime hours", "Giờ làm thêm"]], ["2", ["Requests waiting", "Đơn chờ duyệt"]]],
    list: ["Your last days", "Những ngày gần đây"],
    rows: [
      [["Today", "Hôm nay"], ["In at 07:52", "Vào lúc 07:52"], "info", ["Working", "Đang làm"]],
      [["Wednesday 23 December", "Thứ Tư 23/12"], ["07:55 to 17:04", "07:55 đến 17:04"], "ok", ["Complete", "Đủ công"]],
      [["Tuesday 22 December", "Thứ Ba 22/12"], ["In at 07:49, no check-out", "Vào 07:49, thiếu giờ ra"], "warn", ["To correct", "Cần sửa"]],
    ],
  },
  inspect: {
    name: "LeanWise Inspect", action: { label: ["New inspection", "Kiểm tra mới"], icon: PlusIcon },
    line: ["Quality inspection on the factory floor", "Kiểm tra chất lượng tại xưởng"],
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
    stats: [["12", ["Inspections today", "Phiếu kiểm hôm nay"]], ["4", ["Waiting for approval", "Chờ phê duyệt"]], ["2", ["Lots failed this week", "Lô không đạt tuần này"]]],
    list: ["Latest inspections", "Phiếu kiểm mới nhất"],
    rows: [
      [["Lot 2418, oak chair", "Lô 2418, ghế gỗ sồi"], ["Factory 1, 09:40", "Nhà máy 1, 09:40"], "ok", ["Passed", "Đạt"]],
      [["Lot 2417, side table", "Lô 2417, bàn phụ"], ["Factory 2, 08:15", "Nhà máy 2, 08:15"], "bad", ["Failed", "Không đạt"]],
      [["Lot 2416, bookshelf", "Lô 2416, kệ sách"], ["Factory 1, yesterday", "Nhà máy 1, hôm qua"], "warn", ["To approve", "Chờ duyệt"]],
    ],
  },
  vision: {
    name: "LeanWise Vision", action: { label: ["New study", "Đo mới"], icon: CameraIcon },
    line: ["Time studies from a phone video", "Đo thời gian công việc từ video"],
    pages: [
      { id: "studies", title: ["Studies", "Nghiên cứu"], icon: PlayIcon },
      { id: "review", title: ["To review", "Cần xem lại"], icon: ClipboardCheckIcon, badge: 2 },
      { id: "balance", title: ["Line balancing", "Cân bằng chuyền"], icon: GaugeIcon },
      { id: "stations", title: ["Stations", "Trạm làm việc"], icon: WrenchIcon },
      PEOPLE, SETTINGS,
    ],
    stats: [["6", ["Studies this month", "Nghiên cứu tháng này"]], ["2", ["To review", "Cần xem lại"]], ["48 s", ["Longest cycle", "Chu kỳ dài nhất"]]],
    list: ["Latest studies", "Nghiên cứu mới nhất"],
    rows: [
      [["Station 4, drawer assembly", "Trạm 4, lắp ngăn kéo"], ["5 cycles, 48 s", "5 chu kỳ, 48 giây"], "warn", ["To review", "Cần xem lại"]],
      [["Station 2, sanding", "Trạm 2, chà nhám"], ["4 cycles, 41 s", "4 chu kỳ, 41 giây"], "ok", ["Certified", "Đã xác nhận"]],
      [["Station 7, packing", "Trạm 7, đóng gói"], ["Video uploaded", "Đã tải video lên"], "info", ["Measuring", "Đang đo"]],
    ],
  },
  quality: {
    name: "LeanWise Quality", action: { label: ["Report problem", "Báo lỗi"], icon: CameraIcon },
    line: ["Problems fixed, with proof", "Khắc phục lỗi, có bằng chứng"],
    pages: [
      { id: "overview", title: ["Overview", "Tổng quan"], icon: LayoutDashboardIcon },
      { id: "board", title: ["CAPA board", "Bảng CAPA"], icon: KanbanIcon, badge: 2 },
      { id: "problems", title: ["Problem reports", "Báo cáo lỗi"], icon: ClipboardListIcon },
      { id: "setup", title: ["Set up", "Thiết lập"], icon: SlidersHorizontalIcon },
      PEOPLE, SETTINGS,
    ],
    stats: [["7", ["Open problems", "Lỗi đang mở"]], ["2", ["Actions late", "Việc trễ hạn"]], ["5", ["Closed with proof", "Đã đóng, có bằng chứng"]]],
    list: ["Needs you now", "Cần bạn xử lý"],
    rows: [
      [["Table legs crack at the joint", "Chân bàn nứt tại mối ghép"], ["Approve the cause", "Duyệt nguyên nhân"], "bad", ["2 days late", "Trễ 2 ngày"]],
      [["Wrong label on export cartons", "Sai nhãn trên thùng xuất khẩu"], ["Add evidence", "Thêm bằng chứng"], "warn", ["Due today", "Hạn hôm nay"]],
      [["Paint peels on cabinet doors", "Sơn bong trên cánh tủ"], ["30-day check", "Kiểm lại sau 30 ngày"], "info", ["Checking", "Đang kiểm lại"]],
    ],
  },
}

/* The screens of the switch: id, name, and what to try there. */
export const SCREENS = [
  ["In the app", [
    ["home", "Start page", "Tap the pages, the company and the user picture."],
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
