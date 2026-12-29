// @dsCard group="Blocks" name="Long texts, 375px" subtitle="The shared pages with long Vietnamese names, addresses and labels, each in a grid as an app would place them: nothing makes the page scroll sideways" viewport="375x2600"
const { PeopleList, CompanySettings, CloseAccount, SignInForm, InfoCard, StatCard, Timeline, SetupChecklist, CompanyLabel, UserLabel, StateView, FileUpload, WorkPanel, Badge, Button, FileTextIcon, Undo2Icon, CheckIcon } = window.LeanWiseDesign_f2d907;
const COMPANY = "Công ty Trách nhiệm hữu hạn Sản xuất và Thương mại Nội thất Xuất khẩu Minh Hoà";
const NAME = "Nguyễn Hoàng Thị Phương Thảo Quỳnh Trang";
const MAIL = "phuongthao.quynhtrang.phongkinhdoanh@noithatminhhoa.example.com";
const PEOPLE = [
  { id: "1", name: NAME, initials: "NT", email: MAIL, role: "admin", you: true },
  { id: "2", name: "Lê Minh Châu", initials: "LC", email: MAIL, role: "member", detail: "Xưởng số 2, khu công nghiệp Việt Nam – Singapore, tổ hoàn thiện", status: { label: "Chưa gửi được thư mời", tone: "warning" } },
  { id: "3", email: MAIL, role: "member", waiting: true },
];
const ROLES = [{ id: "admin", label: "Quản trị viên" }, { id: "member", label: "Người dùng xem và duyệt phiếu kiểm" }];
const PEOPLE_TEXTS = { invite: "Mời", resend: "Gửi lại lời mời", withdraw: "Thu hồi lời mời", invited: "Đã mời", remove: "Xoá", you: "bạn", count: (n) => `${n} người` };

lwCard("Long texts, 375px", "Each block in a grid, as an app places it.", (
  <div className="-mx-4 grid gap-8">
    <PeopleList title={<h2 className="text-2xl font-semibold tracking-tight">Người dùng</h2>} people={PEOPLE} roles={ROLES} texts={PEOPLE_TEXTS} onInvite={() => {}} onRoleChange={() => {}} onWithdraw={() => {}} onResend={() => {}} onRemove={() => {}} />
    <CompanySettings company={{ name: COMPANY, taxCode: "0312345678-001", customerNo: "LW-2026-000417" }} readOnly texts={{ title: "Công ty", name: "Tên công ty", taxCodeFixed: "Mã số thuế", customerNo: "Mã khách hàng LeanWise" }} />
    <CloseAccount name={COMPANY} onClose={() => {}} texts={{ title: "Đóng tài khoản công ty", description: "Xoá toàn bộ dữ liệu của mọi người trong công ty.", close: "Đóng tài khoản và xoá dữ liệu" }} />
    <SignInForm providers={[{ label: "Tiếp tục bằng tài khoản Microsoft của công ty", icon: <FileTextIcon aria-hidden="true" />, onClick: () => {} }]} onSubmit={() => {}} texts={{ or: "hoặc", email: "Email", sendCode: "Gửi mã đăng nhập dùng một lần vào hộp thư của tôi" }} link={{ label: "Đăng nhập bằng tên đăng nhập và mật khẩu của công ty", href: "#password" }} />
    <InfoCard icon={<FileTextIcon aria-hidden="true" />} title="Biên bản kiểm tra chất lượng lô 2418, ghế ăn gỗ sồi xuất khẩu" description={MAIL} badge={<Badge variant="secondary">Chờ duyệt</Badge>} info="Xưởng số 2, 26/12/2026 09:40" actions={<><Button variant="outline"><Undo2Icon data-icon="inline-start" aria-hidden="true" />Trả lại để kiểm tra</Button><Button><CheckIcon data-icon="inline-start" aria-hidden="true" />Duyệt</Button></>} />
    <div className="grid grid-cols-2 gap-3">
      <StatCard label="Phiếu kiểm hoàn thành đúng hạn" value="1.234.567" unit="phiếu" change={{ children: "tăng 12,5 % so với tháng trước", direction: "up", tone: "good" }} />
      <StatCard label="Giá trị hàng trả lại" value="98.765.432.100" unit="đ" />
      <StatCard label="Dung lượng" value="5,4" unit="trên 5 GB" meter={108} tone="bad" status={<Badge variant="destructive">Đã vượt quá giới hạn của gói</Badge>} />
    </div>
    <Timeline milestones items={[{ title: "Đã tiếp nhận", time: "21/12, 08:10", state: "done" }, { title: "Đã kiểm tra", time: "23/12, 09:40", state: "done" }, { title: "Chờ phê duyệt", time: "Hôm nay", state: "now" }, { title: "Vận chuyển", time: "28/12", state: "next" }]} />
    <SetupChecklist title="Bắt đầu với Leanwise trong ba bước" progress={(done, total) => `Xong ${done} trong ${total} bước`} steps={[{ title: "Thêm website của công ty", detail: "Trợ lý đọc các trang để học.", done: true }, { title: "Hỏi thử trợ lý như một khách hàng", detail: "noithatminhhoaxuatkhau.example.com/san-pham/ban-ghe-ngoai-troi", action: { label: "Mở khung chat và hỏi thử", href: "#ask" } }, { title: "Cài đặt", detail: "Dán một dòng mã." }]} />
    <CompanyLabel company={{ name: COMPANY, short: "MH", detail: "Xưởng số 2, khu công nghiệp Việt Nam – Singapore" }} />
    <div className="flex items-center gap-3"><UserLabel user={{ name: NAME, initials: "NT", email: MAIL }} detail={COMPANY} /></div>
    <StateView state="error" className="border border-dashed" title="Chưa tải được danh sách phiếu kiểm" description="Kiểm tra kết nối mạng ở xưởng rồi thử lại." onRetry={() => {}} texts={{ retry: "Thử lại" }} />
    <FileUpload value={[new File([new Uint8Array(880640)], "bien-ban-kiem-tra-chat-luong-lo-2418-ghe-an-go-soi-xuat-khau-ban-cuoi.pdf")]} onValueChange={() => {}} progress={[64]} label="Kéo tệp vào đây hoặc chọn từ máy" browseLabel="Chọn tệp" hint="PDF hoặc DOCX, tối đa 25 MB" />
  </div>
));
