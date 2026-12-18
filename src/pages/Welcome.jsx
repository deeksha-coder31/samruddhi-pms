import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/ui";
import LoginSheet from "../auth/LoginSheet";
import { useStore } from "../store/Store";

const OFFERS = [
  ["roi", "Fixed 3% every month", "₹30,000 a month for every ₹10 Lakh you invest, paid straight to your bank account on the same date each month.", true],
  ["invest", "Grow at your own pace", "Start with ₹10 Lakh and add more whenever you wish. Every additional ₹10 Lakh earns its own monthly return."],
  ["doc", "Legally documented", "Each investment comes with a bond paper agreement and an MoU that you can view and download at any time."],
  ["map", "A team in your district", "A dedicated relationship manager close to you, in every one of Karnataka's 31 districts."],
  ["home", "Your own investor dashboard", "See your investments, every monthly payout and your documents in one place, from your phone or computer."],
  ["shield", "Safe, simple login", "Sign in with your registered mobile number and a one-time SMS code. No passwords to remember."],
];
const PLANS = [
  ["Starting plan", "₹10 Lakh", "₹30,000"],
  ["Most chosen", "₹20 Lakh", "₹60,000", true],
  ["Premium", "₹50 Lakh", "₹1,50,000"],
];
const STEPS = [
  ["Meet your advisor", "Your district relationship manager explains the plan and answers every question."],
  ["Invest", "Invest from ₹10 Lakh by bank transfer. We verify the payment and your KYC."],
  ["Sign the agreement", "Receive your bond paper agreement and MoU for every investment."],
  ["Earn every month", "3% is credited to your bank on the same date, every month."],
];

export default function Welcome() {
  const { db } = useStore();
  const [login, setLogin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const hero = useRef(null);

  useEffect(() => {
    const u = () => setShowLogin(window.scrollY > (hero.current ? hero.current.offsetHeight * 0.55 : 400));
    u();
    window.addEventListener("scroll", u, { passive: true });
    return () => window.removeEventListener("scroll", u);
  }, []);

  const go = (id) => (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); };
  const S = db.settings;

  return (
    <div className="lx">
      <header className={"lx-top " + (showLogin ? "on" : "")}>
        <div className="lx-wrap">
          <a className="lx-brand" href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
            <div className="lx-mark">S</div>
            <div><b>{S.company}</b><small>Real estate · Karnataka</small></div>
          </a>
          <nav className="lx-nav">
            <a href="#offers" onClick={go("offers")}>What we offer</a>
            <a href="#plans" onClick={go("plans")}>Returns</a>
            <a href="#journey" onClick={go("journey")}>How it works</a>
          </nav>
          <button className="btn lux lx-login" onClick={() => setLogin(true)} tabIndex={showLogin ? 0 : -1}>
            <Icon name="user" /> Login
          </button>
        </div>
      </header>

      <section className="lx-hero" ref={hero} id="top">
        <div className="lx-wrap">
          <div className="lx-rise">
            <span className="lx-eye">Real estate investments · Karnataka</span>
            <h1>Welcome to <em>{S.company}</em></h1>
            <p>Invest in land and real estate projects across Karnataka and enjoy a steady, fixed income every month, backed by a registered agreement and a dedicated team in your own district.</p>
            <div className="cta">
              <a className="btn lux" href="#offers" onClick={go("offers")}>Explore our offers</a>
              <a className="btn line" href="#plans" onClick={go("plans")}>See your returns</a>
            </div>
          </div>
          <div className="lx-ticket lx-rise d2">
            <div className="tk-h">Investment starts from</div>
            <div className="tk-big num">₹10,00,000</div>
            <div className="tk-sub">Ten lakh rupees</div>
            <div className="tk-sep" />
            <div className="tk-h">You receive every month</div>
            <div className="tk-roi num">₹30,000</div>
            <div className="tk-sub">A fixed 3% monthly return, credited to your bank</div>
            <div className="tk-foot">
              <span><Icon name="check" /> Bond paper agreement</span>
              <span><Icon name="check" /> MoU</span>
              <span><Icon name="check" /> Paid on a fixed date</span>
            </div>
          </div>
        </div>
        <div className="lx-stats">
          <div className="lx-wrap">
            <div className="lx-stat"><b>3%</b><span>fixed return every month</span></div>
            <div className="lx-stat"><b className="num">₹3.6 L</b><span>a year on every ₹10 Lakh</span></div>
            <div className="lx-stat"><b>31</b><span>districts across Karnataka</span></div>
            <div className="lx-stat"><b>100%</b><span>documented on bond paper</span></div>
          </div>
        </div>
      </section>

      <section className="lx-sec" id="offers">
        <div className="lx-wrap">
          <div className="lx-head">
            <span className="lx-eye">What we offer</span>
            <h2>Built for steady, worry-free income</h2>
            <p>Clear terms, written into your agreement and the same for every investor.</p>
          </div>
          <div className="lx-offers">
            {OFFERS.map(([i, t, p, feat]) => (
              <div className={"lx-off " + (feat ? "feat" : "")} key={t}>
                <div className="oi"><Icon name={i} /></div>
                <h3>{t}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lx-sec white" id="plans">
        <div className="lx-wrap">
          <div className="lx-head">
            <span className="lx-eye">Returns at a glance</span>
            <h2>The more you invest, the more you earn</h2>
            <p>Your fixed monthly income at 3%.</p>
          </div>
          <div className="lx-pk">
            {PLANS.map(([l, a, m, mid]) => (
              <div className={"lx-p " + (mid ? "mid" : "")} key={l}>
                <span className="pl">{l}</span>
                <div className="pa num">{a}</div>
                <span className="ps">invested</span>
                <div className="pr"><span>You receive every month</span><b className="num">{m}</b></div>
              </div>
            ))}
          </div>
          <p className="lx-fine">Investments are accepted in multiples of ₹10 Lakh. Returns are paid as per the signed agreement.</p>
        </div>
      </section>

      <section className="lx-refer">
        <div className="lx-wrap">
          <div className="big">5%</div>
          <div>
            <h3>Introduce an investor, earn once</h3>
            <p>Our introducing business partners (IBs) receive a one-time 5% referral reward of ₹50,000 when someone they introduce makes their first investment. Simple and transparent, with no monthly bonus.</p>
          </div>
        </div>
      </section>

      <section className="lx-sec" id="journey">
        <div className="lx-wrap">
          <div className="lx-head">
            <span className="lx-eye">How it works</span>
            <h2>Four simple steps</h2>
          </div>
          <div className="lx-steps">
            {STEPS.map(([b, s]) => (
              <div className="lx-step" key={b}><b>{b}</b><span>{s}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section className="lx-cta">
        <div className="lx-wrap">
          <span className="lx-eye">Investor &amp; team login</span>
          <h2>Already part of Samruddhi?</h2>
          <p>Investors, district CRMs and the head office team can log in with their registered mobile number.</p>
          <button className="btn lux" onClick={() => setLogin(true)}><Icon name="user" /> Login</button>
        </div>
      </section>

      <footer className="lx-foot">
        <div className="lx-wrap">
          <span>© {new Date().getFullYear()} {S.company}, Bengaluru</span>
          <span>Support {S.supportPhone}</span>
        </div>
      </footer>

      {login && <LoginSheet onClose={() => setLogin(false)} />}
    </div>
  );
}
