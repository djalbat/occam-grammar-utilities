"use strict";

import { rulesUtilities } from "occam-parsers";

import { graphFromRules } from "./utilities/graph";
import { cyclesFromGraph } from "./utilities/cycle";
import { MAXIMUM_CYCLE_LENGTH } from "./constants";
import { leftRecursiveCyclesFromCycles } from "./utilities/cycle";
import { rewriteRules, replaceRules, replicateRules } from "./utilities/rules";

const { ruleMapFromRules, startRuleFromRules, rulesFromStartRuleAndRuleMap } = rulesUtilities;

export default function eliminateLeftRecursion(rules) {
  const startRule = startRuleFromRules(rules),
        ruleMap = ruleMapFromRules(rules),
        graph = graphFromRules(rules),
        cycles = cyclesFromGraph(graph),
        leftRecursiveCycles = leftRecursiveCyclesFromCycles(cycles);


  leftRecursiveCycles.forEach((leftRecursiveCycle) => {
    const leftRecursiveCycleLength = leftRecursiveCycle.getLength();

    if (leftRecursiveCycleLength > MAXIMUM_CYCLE_LENGTH) {
      const leftRecursiveCycleString = leftRecursiveCycle.asString();

      throw new Error(`The ${leftRecursiveCycleString} left recursive cycle has length greater than ${MAXIMUM_CYCLE_LENGTH}.`);
    }
  });

  leftRecursiveCycles.forEach((leftRecursiveCycle) => {
    rewriteRules(leftRecursiveCycle, cycles, graph, ruleMap);
  });

  leftRecursiveCycles.forEach((leftRecursiveCycle) => {
    replicateRules(leftRecursiveCycle, cycles, graph, ruleMap);
  });

  leftRecursiveCycles.forEach((leftRecursiveCycle) => {
    replaceRules(leftRecursiveCycle, cycles, graph, ruleMap);
  });

  const checkForCutParts = true,
        visitedRules = [],
        consuming = startRule.isConsuming(ruleMap, visitedRules, checkForCutParts);

  if (!consuming) {
    const startRuleName = startRule.getName();

    throw new Error(`The '${startRuleName}' start rule is not consuming.`);
  }

  rules = rulesFromStartRuleAndRuleMap(startRule, ruleMap); ///

  return rules;
}
