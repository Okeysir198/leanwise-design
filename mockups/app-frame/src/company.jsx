/* The company's own pages: who works in it, and what it is called. The same in every app; only the
   names of the roles differ. */
import * as React from "react"

import { CloseAccount, CompanySettings } from "@/blocks/company-settings"
import { PeopleList } from "@/blocks/people-list"

import { MEMBERS, ROLES, USER } from "./data.js"
import { companyOf, Handed, useMock } from "./shared.jsx"

export function People({ app }) {
  const { s, t, x } = useMock()
  const [people, setPeople] = React.useState(() => (s.company ? MEMBERS.slice(0, 1) : MEMBERS))
  const without = (all, email) => all.filter((p) => p.email !== email)
  const drop = (p) => setPeople((all) => without(all, p.email))
  return (
    <Handed>
      <PeopleList
        title={<h1 className="headline text-3xl max-md:sr-only">{t("People", "Nhân viên")}</h1>}
        people={people.map((p) => ({ ...p, id: p.email, you: p.email === USER.email }))}
        roles={(ROLES[app.id] ?? ROLES.other).map(([id, label, may]) => ({ id, label: x(label), may: x(may) }))}
        onInvite={({ email, role }) => setPeople((all) => [...without(all, email), { email, role, waiting: true }])}
        onRoleChange={(who, role) => setPeople((all) => all.map((p) => (p.email === who.email ? { ...p, role } : p)))}
        onRemove={drop} onWithdraw={drop}
        texts={{
          count: (n) => t(n === 1 ? "1 person" : `${n} people`, `${n} người`),
          invite: t("Invite", "Mời"), inviteTitle: t("Invite a person", "Mời một người"), placeholder: t("name@company.com", "ten@congty.com"),
          role: t("Role", "Vai trò"), roleOf: (name) => t(`Role of ${name}`, `Vai trò của ${name}`), send: t("Send invitation", "Gửi lời mời"),
          cancel: t("Cancel", "Hủy"), invited: t("Invited", "Đã mời"), withdraw: t("Withdraw", "Thu hồi"), remove: t("Remove", "Xóa"), you: t("you", "bạn"), close: t("Close", "Đóng"),
          removeTitle: (p) => t(`Remove ${p.name}?`, `Xóa ${p.name}?`), removeText: () => t("They lose access at once.", "Mất quyền truy cập ngay."),
          roleTitle: (p) => t(`Change the role of ${p.name}?`, `Đổi vai trò của ${p.name}?`), changeRole: t("Change role", "Đổi vai trò"),
          incomplete: t("Check the email address.", "Hãy kiểm tra lại email."), here: t("Already in the list.", "Đã có trong danh sách."),
        }}
      />
    </Handed>
  )
}

export function CompanyPage() {
  const { s, send, t } = useMock()
  const company = companyOf(s)
  /* Who came from an invitation goes back to it once their own account is closed. */
  const close = () => send({ screen: s.invited ? "invite" : "signin", page: null, company: null, name: null, invited: false })
  return (
    <Handed>
      <h1 className="headline text-3xl max-md:sr-only">{t("Settings", "Cài đặt")}</h1>
      <CompanySettings
        company={{ name: company.name, taxCode: s.company ? "" : "0312345678", customerNo: s.company ? undefined : "LW-00184" }}
        onSave={({ name }) => send({ name })}
        texts={{
          title: t("Company", "Công ty"), name: t("Name", "Tên công ty"), taxCode: t("Tax code (optional)", "Mã số thuế (nếu có)"),
          customerNo: t("Customer number", "Mã khách hàng"), save: t("Save", "Lưu"), saved: t("Saved", "Đã lưu"), missing: t("Fill this in.", "Hãy điền ô này."),
        }}
      />
      <CloseAccount
        name={company.name} onClose={close}
        texts={{
          title: t("Close the account", "Đóng tài khoản"), description: t("Deletes all data, for everyone.", "Xóa toàn bộ dữ liệu của mọi người."),
          close: t("Close account", "Đóng tài khoản"), question: (name) => t(`Close the account of ${name}?`, `Đóng tài khoản của ${name}?`),
          warning: t("Deletes everyone's data. This can't be undone.", "Xóa dữ liệu của mọi người. Không thể hoàn tác."), keep: t("Keep it", "Giữ lại"),
        }}
      />
    </Handed>
  )
}
