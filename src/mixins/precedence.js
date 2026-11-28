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

  const strict = true,
        leftLeaningNode = this.retrieveLeftLeaningNode(strict);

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

  const strict = true,
        rightLeaningNode = this.retrieveRightLeaningNode(strict);

  if (rightLeaningNode !== null) {
    const nonTerminalNode = rightLeaningNode, ///
          leftLeaningNode = nonTerminalNode.retrieveLeftLeaningNode();  ///

    if (leftLeaningNode !== null) {
      rightLeaning = true;
    }
  }

  return rightLeaning;
}

function retrieveLeftLeaningNode(strict = false) {
  let leftLeaningNode = null;

  const nonSingular = this.isNonSingular();

  if (nonSingular) {
    this.forwardsSomeChildNode((childNode) => {
      let descendantNode = childNode; ///

      while (true) {
        const terminalNode = descendantNode.isTerminalNode();

        if (terminalNode) {
          break;
        }

        const descendantNonTerminalNode = descendantNode, ///
              intervening = descendantNonTerminalNode.isIntervening();

        if (intervening) {
          const singleChildNode = descendantNonTerminalNode.getSingleChildNode();

          if (singleChildNode === null) {
            break;
          }

          descendantNode = singleChildNode;  ///
        } else {
          leftLeaningNode = descendantNonTerminalNode; ///

          if (strict) {
            const ruleName = descendantNonTerminalNode.getRuleName();

            if (ruleName !== this.ruleName) {
              leftLeaningNode = null;
            }
          }

          break;
        }
      }

      return true;
    });
  }

  return leftLeaningNode;
}

function retrieveRightLeaningNode(strict = false) {
  let rightLeaningNode = null;

  const nonSingular = this.isNonSingular();

  if (nonSingular) {
    this.backwardsSomeChildNode((childNode) => {
      let descendantNode = childNode; ///

      while (true) {
        const terminalNode = descendantNode.isTerminalNode();

        if (terminalNode) {
          break;
        }

        const descendantNonTerminalNode = descendantNode, ///
              intervening = descendantNonTerminalNode.isIntervening();

        if (intervening) {
          const singleChildNode = descendantNonTerminalNode.getSingleChildNode();

          if (singleChildNode === null) {
            break;
          }

          descendantNode = singleChildNode;  ///
        } else {
          rightLeaningNode = descendantNonTerminalNode; ///

          if (strict) {
            const ruleName = descendantNonTerminalNode.getRuleName();

            if (ruleName !== this.ruleName) {
              rightLeaningNode = null;
            }
          }

          break;
        }
      }

      return true;
    });
  }

  return rightLeaningNode;
}

function retrieveNonSingleAscendantNode() {
  let nonSingleAscendantNode = null;

  let ascendantNode = this;

  while (true) {
    const nonSingle = ascendantNode.isNonSingle();

    if (nonSingle) {
      nonSingleAscendantNode = ascendantNode;  ///

      break;
    }

    const parentNode = ascendantNode.getParentNode();

    ascendantNode = parentNode; ///
  }

  return nonSingleAscendantNode;
}

function leanLeft() {
  const rightLeaningNode = this.retrieveRightLeaningNode(),
        rightLeftLeaningNode = rightLeaningNode.retrieveLeftLeaningNode(),  ///
        rightLeaningNodeNonSingleAscendantNode = rightLeaningNode.retrieveNonSingleAscendantNode(),
        rightLeftLeaningNodeNonSingleAscendantNode = rightLeftLeaningNode.retrieveNonSingleAscendantNode(),
        rightLeaningAscendantNode = rightLeaningNodeNonSingleAscendantNode, ///
        rightLeftLeaningAscendantNode = rightLeftLeaningNodeNonSingleAscendantNode;  ///

  this.rotateLeft(rightLeaningNode, rightLeftLeaningNode, rightLeaningAscendantNode, rightLeftLeaningAscendantNode);
}

function leanRight() {
  const leftLeaningNode = this.retrieveLeftLeaningNode(),
        leftRightLeaningNode = leftLeaningNode.retrieveRightLeaningNode(),  ///
        leftLeaningNodeNonSingleAscendantNode = leftLeaningNode.retrieveNonSingleAscendantNode(),
        leftRightLeaningNodeNonSingleAscendantNode = leftRightLeaningNode.retrieveNonSingleAscendantNode(),
        leftLeaningAscendantNode = leftLeaningNodeNonSingleAscendantNode, ///
        leftRightLeaningAscendantNode = leftRightLeaningNodeNonSingleAscendantNode; ///

  this.rotateRight(leftLeaningNode, leftRightLeaningNode, leftLeaningAscendantNode, leftRightLeaningAscendantNode);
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
  retrieveNonSingleAscendantNode,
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
