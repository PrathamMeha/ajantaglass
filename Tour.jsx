import { productRender } from "./visuals";
import React, { useState, useRef, useEffect, Suspense, lazy } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  Plus,
  X,
  Box,
  ArrowUpRight,
} from "lucide-react";
import { gsap } from "gsap";
import { features, chapters, groups, lookup } from "./features";
const House = lazy(() => import("./House"));
class Fallback extends React.Component {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch() {
    this.props.failed();
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}
const finishes = {
  Charcoal: "#343638",
  Champagne: "#c4ac85",
  Bronze: "#855b3f",
  White: "#eeeae0",
};
export default function Tour({ products, configure, paused }) {
  const outer = useRef(),
    stage = useRef();
  const [value, move] = useState(0),
    [selected, pick] = useState(null),
    [opened, open] = useState(true),
    [finish, color] = useState("Charcoal"),
    [ready, loaded] = useState(false),
    [failed, fail] = useState(false);
  const [reduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [canRender, graphics] = useState(null);
  const [started, start] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => {
      const test = document.createElement("canvas").getContext("webgl2");
      graphics(!!test);
      test?.getExtension("WEBGL_lose_context")?.loseContext();
    }, 450);
    return () => clearTimeout(id);
  }, []);
  const supported = canRender && !failed;
  const chapter = Math.min(3, Math.round(value)),
    touring = value > 0.12 || selected !== null;
  const product = selected !== null && lookup(products, selected);
  const focus = (index) => {
    if (!lookup(products, index)) return;
    start(true);
    pick(index);
    open(true);
    color(index === 6 || index === 7 ? "Champagne" : "Charcoal");
  };
  const jump = (step) => {
    pick(null);
    start(true);
    move(step);
    outer.current.scrollIntoView({
      block: "start",
      behavior: reduced ? "instant" : "smooth",
    });
  };
  useEffect(() => {
    const intro = reduced
      ? null
      : gsap.from(stage.current.querySelectorAll(".introduction > *"), {
          opacity: 0,
          y: 16,
          duration: 0.85,
          ease: "power3.out",
          stagger: 0.075,
          clearProps: "transform,opacity",
        });
    const escape = (e) => {
      if (e.key === "Escape" && !document.querySelector(".overlay")) pick(null);
    };
    window.addEventListener("keydown", escape);
    return () => {
      intro?.kill();
      window.removeEventListener("keydown", escape);
    };
  }, []);
  const label = selected !== null ? features[selected] : null;
  const target =
    selected === null ? value : [0.34, 1, 0.34, 0.34, 2, 2, 3, 3][selected];
  return (
    <section ref={outer} id="residence" className="residence">
      <div
        ref={stage}
        className={
          "stage" + (touring ? " touring" : "") + (product ? " focused" : "")
        }
      >
        <div className="view" inert={paused}>
          <div className="introduction" inert={touring}>
            <span className="kicker">
              Sirsa, India &nbsp; / &nbsp; Since 1976
            </span>
            <h1>
              Living
              <br />
              <i>with glass.</i>
            </h1>
            <p>
              Made-to-measure windows, doors and architectural glass for
              contemporary homes.
            </p>
            <button className="visit" onClick={() => jump(0.36)}>
              <Box size={20} strokeWidth={1.45} />
              Explore the house
              <ArrowUpRight size={17} />
            </button>
          </div>
          <div className="architecture">
            {started && supported && (
              <div className="webgl" aria-hidden={!touring}>
                <Fallback failed={() => fail(true)}>
                  <Suspense fallback={null}>
                    <House
                      selected={selected}
                      progress={target}
                      reduced={reduced}
                      opened={opened}
                      finish={finishes[finish]}
                      pick={focus}
                      ready={() => loaded(true)}
                    />
                  </Suspense>
                </Fallback>
              </div>
            )}
            <div
              className={
                "cover" + (touring && ready && supported ? " depart" : "")
              }
            >
              <div className="imageFit">
                <img
                  className="villa"
                  src={
                    touring && !supported
                      ? product
                        ? productRender(product)
                        : [
                            "/render-home.jpg",
                            "/render-terrace.jpg",
                            "/render-living.jpg",
                            "/render-bath.jpg",
                          ][chapter]
                      : "/render-home.jpg"
                  }
                  alt={
                    touring && !supported
                      ? "3D rendering of " +
                        (product?.name || chapters[chapter])
                      : "3D residence with a glass balcony and pool"
                  }
                  fetchPriority="high"
                />
                {!touring &&
                  [
                    [1, 42, 41],
                    [0, 53, 64],
                    [2, 68, 29],
                    [3, 31, 60],
                  ].map(
                    ([id, x, y]) =>
                      lookup(products, id) && (
                        <button
                          key={id}
                          className={"pin pin" + id}
                          aria-label={"Explore " + features[id][0]}
                          style={{ left: x + "%", top: y + "%" }}
                          onClick={() => focus(id)}
                        >
                          <Plus size={18} />
                          <span>{features[id][0]}</span>
                        </button>
                      ),
                  )}
              </div>
            </div>
            {touring && !ready && supported && (
              <span className="loading">Opening the house…</span>
            )}
            {touring && !product && (
              <div className="sceneControls">
                <button className="back" onClick={() => jump(0)}>
                  <ArrowLeft size={17} />
                  Overview
                </button>
                <div>
                  {groups[chapter]
                    .filter((id) => lookup(products, id))
                    .map((id) => (
                      <button key={id} onClick={() => focus(id)}>
                        <Plus size={15} />
                        {features[id][0]}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
          {product && (
            <aside
              className="detailSheet"
              key={selected}
              aria-label="Product details"
            >
              <div className="row">
                <span className="kicker">{chapters[Math.round(target)]}</span>
                <button aria-label="Close details" onClick={() => pick(null)}>
                  <X />
                </button>
              </div>
              <h2>{label[0]}</h2>
              <p>{product.spec}</p>
              {label[5] && (
                <small>
                  {label[5]} · Design request subject to confirmation.
                </small>
              )}
              {supported && ["slide", "swing"].includes(label[4]) && (
                <button className="demonstrate" onClick={() => open(!opened)}>
                  {opened ? "Close" : "Open"} {label[0].toLowerCase()}{" "}
                  <ArrowRight size={16} />
                </button>
              )}
              <p>Finish &nbsp; / &nbsp; {finish}</p>
              <div className="swatches">
                {Object.entries(finishes).map(([key, v]) => (
                  <button
                    aria-label={key}
                    aria-pressed={finish === key}
                    key={key}
                    style={{ background: v }}
                    onClick={() => color(key)}
                  />
                ))}
              </div>
              <button
                className="visit"
                onClick={() =>
                  configure(product, {
                    finish,
                    profile: selected === 2 ? "Aluminium" : "",
                    requirements: label[5] || "",
                    panels: [4, 9, 2, 1, 2, 2, 1, 2][selected],
                  })
                }
              >
                Customize & request quote <ArrowUpRight size={17} />
              </button>
            </aside>
          )}
        </div>
        <div className="chapterBar" inert={paused}>
          <button
            className="scrollHint"
            onClick={() =>
              document
                .getElementById("collections")
                .scrollIntoView({ behavior: reduced ? "instant" : "smooth" })
            }
          >
            <ArrowDown size={17} /> Product collections
          </button>
          <div className="chapters">
            {chapters.map((c, j) => (
              <button
                key={c}
                className={j === chapter ? "on" : ""}
                aria-current={j === chapter ? "step" : undefined}
                onClick={() => jump(j || 0.36)}
              >
                <small>0{j + 1}</small>
                {c}
              </button>
            ))}
          </div>
          <div className="turn">
            <button
              aria-label="Previous view"
              onClick={() =>
                jump(chapter === 0 ? (touring ? 0 : 3) : chapter - 1 || 0.36)
              }
            >
              <ArrowLeft size={19} />
            </button>
            <button
              aria-label="Next view"
              onClick={() => jump((chapter + 1) % 4)}
            >
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
