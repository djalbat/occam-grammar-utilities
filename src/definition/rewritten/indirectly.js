"use strict";

import { Definition } from "occam-parsers";

import { ruleNamePartFromRuleName, optionalPartPartFromPart } from "../../utilities/part";
import { reducedRuleNameFromRuleName,
         repeatedRuleNameFromIndirectRuleName,
         intermediateRepeatedRuleNameFromRuleName,
         indirectlyReducedRuleNameFromIndirectRuleName } from "../../utilities/ruleName";

export default class IndirectlyRewrittenDefinition extends Definition {
  static fromRuleName(ruleName, context) {
    const reducedRuleName = reducedRuleNameFromRuleName(ruleName),
          intermediateRepeatedRuleName = intermediateRepeatedRuleNameFromRuleName(ruleName),
          reducedRuleNamePart = ruleNamePartFromRuleName(reducedRuleName),
          intermediateRepeatedRuleNamePart = ruleNamePartFromRuleName(intermediateRepeatedRuleName),
          optionalInindirectlyDirectlyIntermediateRepeatedRuleNamePartPart = optionalPartPartFromPart(intermediateRepeatedRuleNamePart),
          parts = [
            reducedRuleNamePart,
            optionalInindirectlyDirectlyIntermediateRepeatedRuleNamePartPart
          ],
          precedence = null,
          indirectlyRewrittenDefinition = new IndirectlyRewrittenDefinition(parts, precedence);

    return indirectlyRewrittenDefinition;
  }

  static fromIndirectRuleName(indirectRuleName, context) {
    const indirectlyReducedRuleName = indirectlyReducedRuleNameFromIndirectRuleName(indirectRuleName),
          repeatedRuleName = repeatedRuleNameFromIndirectRuleName(indirectRuleName),
          indirectlyReducedRuleNamePart = ruleNamePartFromRuleName(indirectlyReducedRuleName),
          repeatedRuleNamePart = ruleNamePartFromRuleName(repeatedRuleName),
          parts = [
            indirectlyReducedRuleNamePart,
            repeatedRuleNamePart
          ],
          precedence = null,
          indirectlyRewrittenDefinition = new IndirectlyRewrittenDefinition(parts, precedence);

    return indirectlyRewrittenDefinition;
  }

  static fromRuleNameAndIndirectRuleName(ruleName, indirectRuleName, context) {
    const reducedRuleName = reducedRuleNameFromRuleName(ruleName),
          repeatedRuleName = repeatedRuleNameFromIndirectRuleName(indirectRuleName),
          reduceddRuleNamePart = ruleNamePartFromRuleName(reducedRuleName),
          repeatedRuleNamePart = ruleNamePartFromRuleName(repeatedRuleName),
          optionalInindirectlyDirectlyRepeatedRuleNamePartPart = optionalPartPartFromPart(repeatedRuleNamePart),
          parts = [
            reduceddRuleNamePart,
            optionalInindirectlyDirectlyRepeatedRuleNamePartPart
          ],
          precedence = null,
          indirectlyRewrittenDefinition = new IndirectlyRewrittenDefinition(parts, precedence);

    return indirectlyRewrittenDefinition;
  }
}
