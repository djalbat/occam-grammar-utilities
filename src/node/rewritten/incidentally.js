"use strict";

import { NonTerminalNode } from "occam-parsers";

import restoreMixins from  "../../mixins/restore";

import { restoreChildNodes } from "../../utilities/restore";
import { ruleNameFromRewrittenRuleName } from "../../utilities/ruleName";

class IncidentallyRewrittenNode extends NonTerminalNode {
  rewrite(state) {
    const nonTerminalNode = this; ///

    return nonTerminalNode;
  }

  restore(alternate, state) {
    const terminate = false,
          childNodes = this.overwrite(state);

    restoreChildNodes(childNodes, alternate, state);

    return terminate;
  }

  getBaseRuleName() {
    let ruleName;

    ruleName = this.getRuleName();

    const rewrittenRuleName = ruleName; ///

    ruleName = ruleNameFromRewrittenRuleName(rewrittenRuleName);

    const baseRuleName = ruleName;  ///

    return baseRuleName;
  }

  static fromRuleNameChildNodesPrecedenceAndOpacity(ruleName, childNodes, precedence, opacity) { return NonTerminalNode.fromRuleNameChildNodesPrecedenceAndOpacity(IncidentallyRewrittenNode, ruleName, childNodes, precedence, opacity); }
}

Object.assign(IncidentallyRewrittenNode.prototype, restoreMixins);

export default IncidentallyRewrittenNode;
