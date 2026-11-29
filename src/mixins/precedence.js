"use strict";

import {singleLineCommentType} from "occam-lexers/lib/types";

function rewrite(state) {
  let nonTerminalNode = this; ///

  const rewritable = this.isRewritable();

  if (rewritable) {
    nonTerminalNode = nonTerminalNode.clone();  ///

    nonTerminalNode = nonTerminalNode.balance();  ///
  }

  return nonTerminalNode;
}

function balance() {
  let nonTerminalNode = this; ///

  this.tiltLeft();

  this.tiltRight();

  const whollyUnprecedented = this.isWhollyUnprecedented();

  if (whollyUnprecedented) {
    nonTerminalNode = null;
  }

  return nonTerminalNode;
}

function tiltLeft() {
  let changed;

  do {
    changed = this.tiltLeftPass();
  } while (changed);
}

function tiltRight() {
  let changed;

  do {
    changed = this.tiltRightPass();
  } while (changed);
}

function tiltLeftPass() {
  let changed = false;

  this.forEachChildNonTerminalNode((childNonTerminalNode) => {
    changed = childNonTerminalNode.tiltLeftPass() || changed;
  });

  const rightLeaning = this.isRightLeaning();

  if (rightLeaning) {
    changed = true;

    this.leanLeft();
  }

  return changed;
}

function tiltRightPass() {
  let changed = false;

  this.forEachChildNonTerminalNode((childNonTerminalNode) => {
    changed = childNonTerminalNode.tiltRightPass() || changed;
  });

  const leftLeaning = this.isLeftLeaning(),
        unprecedented = this.isUnprecedented();

  if (leftLeaning && unprecedented) {
    changed = true;

    this.leanRight();
  }

  return changed;
}

function isLeftLeaning() {
  let leftLeaning = false;

  const leftLeaningNode = this.retrieveLeftLeaningNode();

  if (leftLeaningNode !== null) {
    const nonTerminalNode = leftLeaningNode,  ///
          rightLeaningNode = nonTerminalNode.retrieveRightLeaningNode();  ///

    if (rightLeaningNode !== null) {
      leftLeaning = true;
    }
  }

  return leftLeaning;
}

function isRightLeaning() {
  let rightLeaning = false;

  const rightLeaningNode = this.retrieveRightLeaningNode();

  if (rightLeaningNode !== null) {
    const nonTerminalNode = rightLeaningNode, ///
          leftLeaningNode = nonTerminalNode.retrieveLeftLeaningNode();  ///

    if (leftLeaningNode !== null) {
      rightLeaning = true;
    }
  }

  return rightLeaning;
}

function retrieveLeftLeaningNode() {
  let leftLeaningNode = null;

  const effectiveDescendantNode = this.getEffectiveDescendantNode();

  if (effectiveDescendantNode !== null) {
    effectiveDescendantNode.forwardsSomeChildNode((childNode) => {
      let descendantNode = childNode, ///
          descendantNonTerminalNode,
          descendantNodeNonTerminalNode;

      descendantNodeNonTerminalNode = descendantNode.isNonTerminalNode();

      if (descendantNodeNonTerminalNode) {
        descendantNonTerminalNode = descendantNode; ///

        const nonIntervendingDescendantNode = descendantNonTerminalNode.getNonInterveningDescendantNode();

        descendantNode = nonIntervendingDescendantNode; ///
      }

      descendantNodeNonTerminalNode = descendantNode.isNonTerminalNode();

      if (descendantNodeNonTerminalNode) {
        descendantNonTerminalNode = descendantNode; ///

        leftLeaningNode = descendantNonTerminalNode; ///
      }

      return true;
    });
  }

  return leftLeaningNode;
}

function retrieveRightLeaningNode() {
  let rightLeaningNode = null;

  const effectiveDescendantNode = this.getEffectiveDescendantNode();

  if (effectiveDescendantNode !== null) {
    effectiveDescendantNode.backwardsSomeChildNode((childNode) => {
      let descendantNode = childNode, ///
          descendantNonTerminalNode,
          descendantNodeNonTerminalNode;

      descendantNodeNonTerminalNode = descendantNode.isNonTerminalNode();

      if (descendantNodeNonTerminalNode) {
        descendantNonTerminalNode = descendantNode; ///

        const nonIntervendingDescendantNode = descendantNonTerminalNode.getNonInterveningDescendantNode();

        descendantNode = nonIntervendingDescendantNode; ///
      }

      descendantNodeNonTerminalNode = descendantNode.isNonTerminalNode();

      if (descendantNodeNonTerminalNode) {
        descendantNonTerminalNode = descendantNode; ///

        rightLeaningNode = descendantNonTerminalNode; ///
      }

      return true;
    });
  }

  return rightLeaningNode;
}

function getEffectiveAscendantNode() {
  let effectiveAscendantNode = null;

  const nonSingle = this.isNonSingle();

  if (nonSingle) {
    effectiveAscendantNode= this; ///
  } else {
    const parentNode = this.getParentNode(),
          parentNodeIntervening = parentNode.isIntervening();

    if (parentNodeIntervening) {
      effectiveAscendantNode = parentNode; ///
    }
  }

  return effectiveAscendantNode;
}

function getEffectiveDescendantNode() {
  let effectiveDescendantNode = null;

  const nonSingular = this.isNonSingular();

  if (nonSingular) {
    effectiveDescendantNode= this; ///
  } else {
    const singleChildNode = this.getSingleChildNode(),
          singleChildNodeIntervening = singleChildNode.isIntervening();

    if (singleChildNodeIntervening) {
      effectiveDescendantNode = singleChildNode; ///
    }
  }

  return effectiveDescendantNode;
}

function getNonInterveningDescendantNode() {
  let nonIntervendingDescendantNode;

  const intervening = this.isIntervening();

  if (intervening) {
    const singleChildNode = this.getSingleChildNode();

    nonIntervendingDescendantNode = singleChildNode; ///
  } else {
    nonIntervendingDescendantNode= this; ///
  }

  return nonIntervendingDescendantNode;
}

function leanLeft() {
  const effectiveDescendantNode = this.getEffectiveDescendantNode(),
        rightLeaningNode = this.retrieveRightLeaningNode(),
        rightLeftLeaningNode = rightLeaningNode.retrieveLeftLeaningNode(),  ///
        rightLeaningNodeEffectiveAscendantNode = rightLeaningNode.getEffectiveAscendantNode(),
        rightLeftLeaningNodeEffectiveAscendantNode = rightLeftLeaningNode.getEffectiveAscendantNode(),
        rightLeaningAscendantNode = rightLeaningNodeEffectiveAscendantNode, ///
        rightLeftLeaningAscendantNode = rightLeftLeaningNodeEffectiveAscendantNode;  ///

  effectiveDescendantNode.rotateLeft(rightLeaningNode, rightLeftLeaningNode, rightLeaningAscendantNode, rightLeftLeaningAscendantNode);
}

function leanRight() {
  const effectiveDescendantNode = this.getEffectiveDescendantNode(),
        leftLeaningNode = this.retrieveLeftLeaningNode(),
        leftRightLeaningNode = leftLeaningNode.retrieveRightLeaningNode(),  ///
        leftLeaningNodeEffectiveAscendantNode = leftLeaningNode.getEffectiveAscendantNode(),
        leftRightLeaningNodeEffectiveAscendantNode = leftRightLeaningNode.getEffectiveAscendantNode(),
        leftLeaningAscendantNode = leftLeaningNodeEffectiveAscendantNode, ///
        leftRightLeaningAscendantNode = leftRightLeaningNodeEffectiveAscendantNode; ///

  effectiveDescendantNode.rotateRight(leftLeaningNode, leftRightLeaningNode, leftLeaningAscendantNode, leftRightLeaningAscendantNode);
}

function rotateLeft(rightLeaningNode, rightLeftLeaningNode, rightLeaningAscendantNode, rightLeftLeaningAscendantNode) {
  let removedChildNodes,
      prependedChildNodes;

  removedChildNodes = rightLeaningNode.removeAllButFirstChildNode();

  const rightChildNodes = removedChildNodes;  ///

  rightLeftLeaningAscendantNode.remove();

  removedChildNodes = this.removeAllButLastChildNode();

  const leftChildNodes = removedChildNodes; ///

  rightLeaningAscendantNode.remove();

  prependedChildNodes = [  ///
    ...leftChildNodes,
    rightLeftLeaningAscendantNode
  ];

  rightLeaningNode.prependChildNodes(prependedChildNodes);

  prependedChildNodes = [  ///
    rightLeaningAscendantNode,
    ...rightChildNodes
  ];

  this.prependChildNodes(prependedChildNodes);

  const opacity = rightLeaningNode.getOpacity(),
        ruleName = rightLeaningNode.getRuleName(),
        precedence = rightLeaningNode.getPrecedence();

  rightLeaningNode.setOpacity(this.opacity);

  rightLeaningNode.setRuleName(this.ruleName);

  rightLeaningNode.setPrecedence(this.precedence);

  this.opacity = opacity;

  this.ruleName = ruleName;

  this.precedence = precedence;
}

function rotateRight(leftLeaningNode, leftRightLeaningNode, leftLeaningAscendantNode, leftRightLeaningAscendantNode) {
  let removedChildNodes,
      prependedChildNodes;

  removedChildNodes = leftLeaningNode.removeAllButLastChildNode();

  const leftChildNodes = removedChildNodes;  ///

  leftRightLeaningAscendantNode.remove();

  removedChildNodes = this.removeAllButFirstChildNode();

  const rightChildNodes = removedChildNodes; ///

  leftLeaningAscendantNode.remove();

  prependedChildNodes = [  ///
    leftRightLeaningAscendantNode,
    ...rightChildNodes,
  ];

  leftLeaningNode.prependChildNodes(prependedChildNodes);

  prependedChildNodes = [  ///
    ...leftChildNodes,
    leftLeaningAscendantNode
  ];

  this.prependChildNodes(prependedChildNodes);

  const opacity = leftLeaningNode.getOpacity(),
        ruleName = leftLeaningNode.getRuleName(),
        precedence = leftLeaningNode.getPrecedence();

  leftLeaningNode.setOpacity(this.opacity);

  leftLeaningNode.setRuleName(this.ruleName);

  leftLeaningNode.setPrecedence(this.precedence);

  this.opacity = opacity;

  this.ruleName = ruleName;

  this.precedence = precedence;
}

function forEachChildNonTerminalNode(callback) {
  this.forEachChildNode((childNode) => {
    const childNodeNonTerminalNode = childNode.isNonTerminalNode();

    if (childNodeNonTerminalNode) {
      const nonTerminalNode = childNode;  //.

      callback(nonTerminalNode);
    }
  });
}

function removeAllButLastChildNode() {
  const multiplicity = this.getMultiplicity(),
        startIndex = 0,
        deleteCount = (multiplicity - 1),
        removedChildNodes = this.spliceChildNodes(startIndex, deleteCount);

  return removedChildNodes;
}

function removeAllButFirstChildNode() {
  const multiplicity = this.getMultiplicity(),
        startIndex = 1,
        deleteCount = (multiplicity - 1),
        removedChildNodes = this.spliceChildNodes(startIndex, deleteCount);

  return removedChildNodes;
}

function isWhollyUnprecedented() {
  let whollyUnprecedented = false;

  const unprecedented = this.isUnprecedented();

  if (unprecedented) {
    whollyUnprecedented = true;
  } else {
    this.forEachChildNonTerminalNode((childNonTerminalNode) => {
      whollyUnprecedented = whollyUnprecedented || childNonTerminalNode.isWhollyUnprecedented();
    });
  }

  return whollyUnprecedented;
}

const precedenceMixins = {
  rewrite,
  balance,
  tiltLeft,
  tiltRight,
  tiltLeftPass,
  tiltRightPass,
  isLeftLeaning,
  isRightLeaning,
  retrieveLeftLeaningNode,
  retrieveRightLeaningNode,
  getEffectiveAscendantNode,
  getEffectiveDescendantNode,
  getNonInterveningDescendantNode,
  leanLeft,
  leanRight,
  rotateLeft,
  rotateRight,
  forEachChildNonTerminalNode,
  removeAllButFirstChildNode,
  removeAllButLastChildNode,
  isWhollyUnprecedented
};

export default precedenceMixins;
