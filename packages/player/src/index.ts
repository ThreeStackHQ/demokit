interface DemoKitOptions {
  el: HTMLElement;
  demoId: string;
}

class DemoKitPlayer {
  private el: HTMLElement;
  private demoId: string;

  constructor(options: DemoKitOptions) {
    this.el = options.el;
    this.demoId = options.demoId;
    this.init();
  }

  private init(): void {
    this.el.setAttribute("data-demokit-ready", "true");
  }

  destroy(): void {
    this.el.removeAttribute("data-demokit-ready");
  }
}

function autoInit(): void {
  const elements = document.querySelectorAll<HTMLElement>("[data-demokit-id]");
  elements.forEach((el) => {
    const demoId = el.getAttribute("data-demokit-id");
    if (demoId && !el.hasAttribute("data-demokit-ready")) {
      new DemoKitPlayer({ el, demoId });
    }
  });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoInit);
  } else {
    autoInit();
  }
}

export { DemoKitPlayer, autoInit };
