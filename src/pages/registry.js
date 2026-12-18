import AdminOverview from "./admin/Overview";
import Districts from "./admin/Districts";
import Investors from "./admin/Investors";
import Requests from "./admin/Requests";
import Ibs from "./admin/Ibs";
import Agreements from "./admin/Agreements";
import Withdrawals from "./admin/Withdrawals";
import Queries from "./admin/Queries";
import Announcements from "./admin/Announcements";
import Settings from "./admin/Settings";
import InvestorOverview from "./investor/Overview";
import { MyIds, Returns, BuyId, MyAgreements, Withdraw, Ask, News, Profile } from "./investor/Pages";

/** Super Admin and District CRM share these pages; CRM sees its own district only. */
export const ADMIN_PAGES = {
  overview: AdminOverview, districts: Districts, investors: Investors, requests: Requests, ibs: Ibs,
  agreements: Agreements, withdrawals: Withdrawals, queries: Queries, announcements: Announcements, settings: Settings,
};
export const INVESTOR_PAGES = {
  overview: InvestorOverview, investments: MyIds, returns: Returns, request: BuyId, agreements: MyAgreements,
  withdraw: Withdraw, ask: Ask, news: News, profile: Profile,
};
