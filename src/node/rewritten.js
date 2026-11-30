"use strict";

import { NonTerminalNode } from "occam-parsers";

import restoreMixins from  "../mixins/restore";

import { restoreChildNodes } from "../utilities/restore";
import { ruleNameFromRewrittenRuleName } from "../utilities/ruleName";

class RewrittenNode extends NonTerminalNode {
  isolate() {
    this.forEachChildNode((childNode) => {
      childNode.isolate();
    });
  }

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

  static fromRuleNameChildNodesPrecedenceAndOpacity(ruleName, childNodes, precedence, opacity) { return NonTerminalNode.fromRuleNameChildNodesPrecedenceAndOpacity(RewrittenNode, ruleName, childNodes, precedence, opacity); }
}

Object.assign(RewrittenNode.prototype, restoreMixins);

export default RewrittenNode;
