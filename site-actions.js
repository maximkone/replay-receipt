// The page's operations, registered as agent tools. agent-manifest.json loads this module
// through "actions.module"; only the names in "actions.agentTools" become tools the agent
// can call, as website_<name>.
//
// Every action calls the same App.page method a button calls, so the assistant and the
// visitor always see one page state. Reads run without a dialog; writes here are all
// reversible and say so. Nothing on this page spends money, writes to a server or places
// an order of any kind.
import { App } from "./app.js";

/** The page's operations as agent actions. */
export class SiteActions {
  /**
   * Register every action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.stateAction());
    actions.register(SiteActions.verifyAction());
    actions.register(SiteActions.selectAction());
    actions.register(SiteActions.tamperAction());
    actions.register(SiteActions.restoreAction());
    actions.register(SiteActions.replayAction());
  }

  /** Read the receipt, the recording list and the page's own verification state. */
  static stateAction() {
    return {
      name: "get_receipt_state",
      description:
        "Read the current recording's receipt (seed, ticks, samples, canonical bytes, FNV-1a 64 hash), the list of recordings and the page's last verification. Call it before answering any question about the receipt, the recording or what the hash covers, and again after any other tool because the visitor can press the page's buttons too.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  /** Recompute the hash here and compare it with a receipt hash. */
  static verifyAction() {
    return {
      name: "verify_receipt",
      description:
        "Recompute the recording's FNV-1a 64 receipt in this browser and compare it with the expected hash. Omit expected to compare against the recording's own receipt (always true, a sanity check); pass a 16-hex-digit hash to check a receipt someone else printed. Returns ok, the computed hash, the expected hash, and on a refusal the reason. Use it whenever the visitor asks whether a receipt is genuine or a tape was edited.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {
          expected: {
            type: "string",
            description: "A 16-hex-digit FNV-1a 64 receipt hash to check, or omit for the recording's own.",
          },
        },
        additionalProperties: false,
      },
      execute: (args = {}) => App.page.verify(args.expected),
    };
  }

  /** Choose which recording the page shows. */
  static selectAction() {
    return {
      name: "select_recording",
      description:
        "Show one of the recordings the page ships. Call it only when the visitor asks for one of the ids from website_get_receipt_state. Reversible: the visitor can pick another recording on the page. Returns the new bout and receipt, or ok false with the ids that exist.",
      effect: "write",
      reversible: true,
      inputSchema: {
        type: "object",
        properties: {
          id: { type: "string", description: "A recording id from website_get_receipt_state." },
        },
        required: ["id"],
        additionalProperties: false,
      },
      execute: (args = {}) => App.page.selectBout(args.id),
    };
  }

  /** Move one sample by 2 mm, so the visitor can watch the receipt refuse it. */
  static tamperAction() {
    return {
      name: "tamper_recording",
      description:
        "Edit one recorded position by two millimetres in this page's copy of the tape, so the receipt no longer matches. Call it only when the visitor asks what an edited tape looks like or asks you to break the recording. Reversible with website_restore_recording. Returns the new hash and the recorded receipt it now disagrees with.",
      effect: "write",
      reversible: true,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.tamper(),
    };
  }

  /** Put the recording back exactly as it was. */
  static restoreAction() {
    return {
      name: "restore_recording",
      description:
        "Restore the recording this page ships, undoing website_tamper_recording. Call it only when the visitor asks to put the tape back or to see the genuine receipt again. Returns the restored hash, which matches the recorded receipt.",
      effect: "write",
      reversible: true,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.restore(),
    };
  }

  /** Play the recording on the canvas. */
  static replayAction() {
    return {
      name: "replay_recording",
      description:
        "Play the current recording on the page: one frame per recorded tick, drawing each fighter's path. Call it when the visitor asks to see the bout or the path. Returns the tick count and how many ticks actually move, or a note when it is already playing.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.replay(),
    };
  }
}

/** The harness and the runtime call this one entry point, the way the skill's template imports it. */
export const registerActions = (facade) => SiteActions.registerActions(facade);
