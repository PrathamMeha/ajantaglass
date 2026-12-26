import "./typography";
import React, { useEffect, useState, Suspense, lazy } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  Box,
  Phone,
  Menu,
  X,
  MessageCircle,
  Plus,
  MapPin,
  ChevronDown,
  Move3D,
} from "lucide-react";
import { api, fields, Brand, Form, Contact, Item, blank } from "./public-common";
import { categories, tickets } from "./catalogue";
import { productRender } from "./visuals";
import Tour from "./Tour";
import "./studio.css";
const Preview = lazy(() => import("./Preview"));
const wa = "https://wa.me/919215400355",
  tel = "tel:+919215400355";
export default function Public() {
  const [verification, verify] = useState(null);
  const [s, data] = useState({
      products: [],
      reviews: [],
      materials: [],
    }),
    [cat, choose] = useState("All"),
    [panel, toggle] = useState(""),
    [i, set] = useState({}),
    [cart, add] = useState([]),
    [b, update] = useState({}),
    [menu, expand] = useState(false),
    [answer, reply] = useState(),
    [query, search] = useState("");
  useEffect(() => {
    api("public")
      .then(data)
      .catch((e) => alert(e.message));
  }, []);
  useEffect(() => {
    document.body.style.overflow = panel ? "hidden" : "";
    const esc = (e) => {
      if (e.key === "Escape") toggle("");
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [panel]);
  const product = s.products.find((x) => x.name === i.product) || s.products[0];
  const f = fields(b, update);
  const show = (name) => {
    expand(false);
    update({});
    toggle(name);
  };
  const select = (p, room = false) => {
    if (!p) return;
    set(blank(p.name));
    show(room ? "3D preview" : "Configure");
  };
  const enter = () => {
    expand(false);
    document.querySelector(".introduction .visit").click();
  };
  const request = () => show("Request quotation");
  const form = async (action) => {
    const v = await api(action, {
      ...b,
      source: cart.some((x) => x.assistant) ? "assistant" : "website",
      items: cart,
    });
    if (action === "request") {
      add([]);
      verify(v.verify);
    }
    show(
      action === "review"
        ? "Thank you. Your review awaits approval."
        : action === "ticket"
          ? "Support ticket AJ-T" + v.id
          : "Request AJ-R" + v.id + " received",
    );
  };
  return (
    <div className="studio">
      <header>
        <Brand />
        <nav className={menu ? "expanded" : ""} onClick={() => expand(false)}>
          <a href="#collections">Collections</a>
          <button onClick={enter}>House tour</button>
          <a href="#legacy">Our legacy</a>
          <a href="#order">Order</a>
          <a href="#contact">Visit us</a>
        </nav>
        <div className="actions">
          <a className="call" href={tel} aria-label="Call Ajanta">
            <Phone size={19} />
          </a>
          <button onClick={request}>
            Request quote {cart.length || ""} <ArrowUpRight size={17} />
          </button>
          <button
            className="hamb"
            aria-label="Menu"
            onClick={() => expand(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <Tour
        products={s.products}
        paused={!!panel}
        configure={(p, options) => {
          set({ ...blank(p.name), ...options });
          show("Configure");
        }}
      />
      <section className="wrap" id="collections">
        <div className="eyebrow">Made to measure</div>
        <div className="row">
          <h2>Product collections</h2>
          <div className="tabs">
            {["All", ...categories].map((c) => (
              <button
                key={c}
                className={cat === c ? "selected" : ""}
                onClick={() => {
                  choose(c);
                  search("");
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        {cat !== "All" && (
          <input
            placeholder="Search products and specifications"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        )}
        <div className="cards">
          {s.products
            .filter(
              (p) =>
                cat === "All" ||
                (p.category === cat &&
                  (p.name + p.spec + p.motion)
                    .toLowerCase()
                    .includes(query.toLowerCase())),
            )
            .map((p) => (
              <button key={p.id} onClick={() => select(p)}>
                <img src={productRender(p)} alt="" loading="lazy" />
                <div>
                  {p.name}
                  <ArrowUpRight />
                </div>
              </button>
            ))}
        </div>
        <p className="muted">
          Illustrative 3D renders · Select a system for specifications and
          custom sizing.
        </p>
      </section>
      <section id="legacy" className="heritage">
        <img
          src="/render-terrace.jpg"
          alt="3D view of the glass balcony and sliding doors"
          loading="lazy"
        />
        <div className="history">
          <div className="eyebrow">Our legacy</div>
          <h2>50 years in Sirsa</h2>
          <ol className="timeline">
            <li>
              <time dateTime="1976">1976</time>
              <div>
                <h3>Glassmaking in Sirsa</h3>
                <p>
                  Ajanta Glass House opened its first workshop, making custom
                  glass for local homes.
                </p>
              </div>
            </li>
            <li>
              <time dateTime="2005">2005</time>
              <div>
                <h3>Architectural systems</h3>
                <p>
                  We introduced automated glass tempering and precision
                  manufacturing for slim door and window profiles.
                </p>
              </div>
            </li>
            <li>
              <time dateTime="2026">2026</time>
              <div>
                <h3>Online sizing and quotations</h3>
                <p>
                  Customers can now submit measurements and request quotations
                  online, with Sunny Mehta overseeing specifications.
                </p>
              </div>
            </li>
          </ol>
          <div className="reach">
            <span>10,000+ clients</span>
            <span>25,000+ panels delivered</span>
          </div>
        </div>
      </section>
      <section id="order" className="orderPrompt">
        <h2>
          Place an order <i>or request a quote.</i>
        </h2>
        <p>
          Send your order details on WhatsApp, or enter your measurements for a
          written quotation.
        </p>
        <div className="orderActions">
          <a
            className="btn"
            target="_blank"
            rel="noopener noreferrer"
            href={
              wa +
              "?text=" +
              encodeURIComponent(
                "Hello Ajanta Glass House, I’d like to place an order. Please confirm the specifications, price and delivery details with me.",
              )
            }
          >
            <MessageCircle size={18} /> Order on WhatsApp
          </a>
          <button className="light" onClick={request}>
            Request a quotation <ArrowUpRight size={17} />
          </button>
        </div>
      </section>
      {s.reviews.length > 0 && (
        <section className="reviews">
          <h2>Customer reviews</h2>
          {s.reviews.map((x) => (
            <article key={x.id}>
              {"★".repeat(x.rating)}
              <p>{x.body}</p>
              {x.name} · {x.profession}
            </article>
          ))}
        </section>
      )}
      <footer id="contact">
        <div>
          <h2>
            <a
              href="https://maps.app.goo.gl/1BENSd4XH3TQqmTw6"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit us <ArrowUpRight aria-hidden="true" />
            </a>
          </h2>
          <p>Ajanta Glass House · Sirsa Road, Sirsa, Haryana</p>
          <a
            className="directions"
            href="https://maps.app.goo.gl/1BENSd4XH3TQqmTw6"
          >
            <MapPin size={16} /> Get directions
          </a>
          <div className="quick">
            <a href={tel}>
              <Phone size={15} /> +91 9215400355
            </a>
            <a href={wa}>
              <MessageCircle size={16} /> WhatsApp
            </a>
            <a href="mailto:ajnatafenestration@gmail.com">Email us</a>
            <a href="https://instagram.com/ajantafenestration">Instagram</a>
          </div>
          <div className="quick secondary">
            <button onClick={() => show("Leave a review")}>
              Leave a review
            </button>
            <button onClick={() => show("Customer support")}>Support</button>
            <button onClick={() => show("Ajanta Assistant")}>Ask Ajanta</button>
          </div>
        </div>
        <iframe
          title="Ajanta showroom map"
          loading="lazy"
          src="https://maps.google.com/maps?q=Ajanta%20Glass%20Store,%20Sirsa%20Road&t=&z=14&ie=UTF8&iwloc=&output=embed"
        />
      </footer>
      {panel && (
        <div
          className="overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) toggle("");
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={panel}
            key={panel}
          >
            <div className="row">
              <h3>{panel}</h3>
              <button
                className="light"
                aria-label="Close"
                onClick={() => toggle("")}
              >
                <X />
              </button>
            </div>
            {verification && panel.startsWith("Request AJ-R") && (
              <a className="btn" href={verification}>
                Confirm updates in WhatsApp
              </a>
            )}
            {["Configure", "3D preview"].includes(panel) && product && (
              <>
                <select
                  aria-label="Product"
                  value={product.name}
                  onChange={(e) => set(blank(e.target.value))}
                >
                  {s.products.map((p) => (
                    <option key={p.id}>{p.name}</option>
                  ))}
                </select>

                {panel === "3D preview" ? (
                  <Suspense fallback="Loading showroom…">
                    <Preview
                      products={s.products}
                      product={product}
                      i={i}
                      select={(p) => set(blank(p.name))}
                    />
                  </Suspense>
                ) : (
                  <img
                    className="detail"
                    src={productRender(product)}
                    alt={product.name}
                  />
                )}
                <h3>{product.name}</h3>
                <p>{product.spec}</p>
                <button
                  className="light"
                  onClick={() =>
                    toggle(panel === "Configure" ? "3D preview" : "Configure")
                  }
                >
                  <Move3D size={18} />
                  {panel === "Configure" ? "Try in 3D" : "View render"}
                </button>
                <p>
                  Options are requests subject to confirmation. Enter custom
                  details below.
                </p>
                <Form
                  label="Add to quotation"
                  submit={() => {
                    add([...cart, i]);
                    request();
                  }}
                >
                  <Item i={i} set={set} s={s} />
                </Form>
              </>
            )}
            {panel === "Request quotation" && (
              <>
                {cart.map((x, j) => (
                  <article key={j}>
                    {x.product} · {x.width} × {x.height} {x.unit} · Qty{" "}
                    {x.quantity}{" "}
                    <button
                      className="light"
                      onClick={() => add(cart.filter((_, k) => k !== j))}
                    >
                      Remove
                    </button>
                  </article>
                ))}
                <button className="light" onClick={() => select(s.products[0])}>
                  <Plus size={17} />
                  Add product
                </button>
                {cart.length > 0 ? (
                  <Form label="Submit request" submit={() => form("request")}>
                    <Contact b={b} set={update} />
                    <label>
                      <input
                        type="checkbox"
                        checked={!!b.optIn}
                        onChange={(e) =>
                          update({ ...b, optIn: e.target.checked })
                        }
                      />{" "}
                      I agree to receive Ajanta inquiry, quotation, order and
                      invoice updates on WhatsApp. Reply STOP to opt out.
                    </label>
                    {b.optIn &&
                      f("whatsapp", "WhatsApp number if different", "tel")}
                    {navigator.geolocation && (
                      <button
                        className="light"
                        type="button"
                        onClick={() =>
                          navigator.geolocation.getCurrentPosition(
                            ({ coords }) =>
                              update((prev) => ({
                                ...prev,
                                address: (
                                  (prev.address || "") +
                                  " https://maps.google.com/?q=" +
                                  coords.latitude +
                                  "," +
                                  coords.longitude
                                ).trim(),
                              })),
                            () =>
                              alert(
                                "Location unavailable. Enter your address manually.",
                              ),
                          )
                        }
                      >
                        Add site location
                      </button>
                    )}
                  </Form>
                ) : (
                  <p>
                    Choose a product and enter measurements to start, or{" "}
                    <a href={wa}>ask on WhatsApp</a>.
                  </p>
                )}
              </>
            )}
            {panel === "Leave a review" && (
              <Form label="Submit for approval" submit={() => form("review")}>
                {f("name", "Name", "text", true)}
                {f("profession", "Profession")}
                {f("rating", "Stars", [5, 4, 3, 2, 1], true)}
                {f("body", "Review", "long", true)}
              </Form>
            )}
            {panel === "Customer support" && (
              <Form label="Create ticket" submit={() => form("ticket")}>
                <Contact b={b} set={update} />
                {f("category", "Category", tickets, true)}
                {f("body", "How can we help?", "long", true)}
              </Form>
            )}
            {panel === "Ajanta Assistant" && (
              <>
                <p>
                  {s.ai ? "AI catalogue search" : "Catalogue search"} · Ask
                  about systems or compare two products.
                </p>
                <Form
                  label="Ask Ajanta"
                  submit={async () =>
                    reply(await api("ask", { ...b, previous: answer?.draft }))
                  }
                >
                  {f("question", "Question", "text", true)}
                </Form>
                {answer?.draft.product && (
                  <article>
                    <h3>{answer.draft.product}</h3>
                    <p>
                      {answer.draft.quantity || "?"} pcs ·{" "}
                      {answer.draft.width || "?"} × {answer.draft.height || "?"}{" "}
                      {answer.draft.unit || "?"}
                    </p>
                    <p>
                      {[
                        answer.draft.material,
                        answer.draft.requirements,
                        answer.draft.thickness,
                        answer.draft.profile,
                        answer.draft.finish,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <button
                      onClick={() => {
                        set({
                          ...blank(answer.draft.product),
                          ...answer.draft,
                          assistant: true,
                        });
                        show("Configure");
                      }}
                    >
                      Review configuration
                    </button>
                  </article>
                )}
                {answer?.documents.map((doc) => (
                  <p key={doc.id}>
                    <strong>{doc.title}</strong> · {doc.body}
                  </p>
                ))}
                {answer?.products.map((p) => (
                  <article key={p.id}>
                    <h3>{p.name}</h3>
                    <p>{p.spec}</p>
                    <button onClick={() => select(p)}>Configure</button>
                  </article>
                ))}
                <p>{answer?.guide}</p>
                {answer && (
                  <button
                    className="light"
                    onClick={() => {
                      reply(null);
                      update({});
                    }}
                  >
                    Clear
                  </button>
                )}
                {(window.SpeechRecognition ||
                  window.webkitSpeechRecognition) && (
                  <button
                    onClick={() => {
                      const speech = new (
                        window.SpeechRecognition ||
                        window.webkitSpeechRecognition
                      )();
                      speech.lang = navigator.language.startsWith("hi")
                        ? "hi-IN"
                        : "en-IN";
                      speech.onresult = (e) =>
                        update({ question: e.results[0][0].transcript });
                      speech.onerror = () =>
                        alert(
                          "Voice input unavailable. Type your question instead.",
                        );
                      speech.start();
                    }}
                  >
                    Voice input
                  </button>
                )}
                <a className="btn" href={wa}>
                  WhatsApp staff
                </a>
                <button onClick={request}>Request quotation</button>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
