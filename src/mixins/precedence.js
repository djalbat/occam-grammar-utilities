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

  nonTerminalNode.tiltLeft();

  nonTerminalNode.tiltRight();

  const whollyUnprecedented = isWhollyUnprecedented(nonTerminalNode);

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

  this.forEachNonSingularDescendantNonTerminalNode((nonSingularDescendantNonTerminalNode) => {
    changed = nonSingularDescendantNonTerminalNode.tiltLeftPass() || changed;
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

  this.forEachNonSingularDescendantNonTerminalNode((nonSingularDescendantNonTerminalNode) => {
    changed = nonSingularDescendantNonTerminalNode.tiltRightPass() || changed;
  });

  const leftLeaning = this.isLeftLeaning();

  if (leftLeaning) {
    const unprecedented = isUnprecedented(this);

    if (unprecedented) {
      changed = true;

      this.leanRight();
    }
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

function removeAllButFirstChildNode() {
  const multiplicity = this.getMultiplicity(),
        startIndex = 1,
        deleteCount = (multiplicity - 1),
        removedChildNodes = this.spliceChildNodes(startIndex, deleteCount);

  return removedChildNodes;
}

function removeAllButLastChildNode() {
  const multiplicity = this.getMultiplicity(),
        startIndex = 0,
        deleteCount = (multiplicity - 1),
        removedChildNodes = this.spliceChildNodes(startIndex, deleteCount);

  return removedChildNodes;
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

function forEachNonSingularDescendantNonTerminalNode(callback) {
  this.forEachChildNonTerminalNode((childNonTerminalNode) => {
    let nonSingularDescendantNonTerminalNode = null,
        descendantNonTerminalNode = childNonTerminalNode;

    while (true) {
      const singular = descendantNonTerminalNode.isSingular();

      if (!singular) {
        nonSingularDescendantNonTerminalNode = descendantNonTerminalNode; ///

        break;
      }

      const singleChildNode = descendantNonTerminalNode.getSingleChildNode(),
            singleChildNodeTerminalNode = singleChildNode.isTerminalNode();

      if (singleChildNodeTerminalNode) {
        break;
      }

      descendantNonTerminalNode = singleChildNode; ///
    }

    if (nonSingularDescendantNonTerminalNode !== null) {
      callback(nonSingularDescendantNonTerminalNode);
    }
  });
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
  removeAllButFirstChildNode,
  removeAllButLastChildNode,
  forEachChildNonTerminalNode,
  forEachNonSingularDescendantNonTerminalNode
};

export default precedenceMixins;

function isUnprecedented(nonTerminalNode) {
  let unprecedented = false;

  const intervening = nonTerminalNode.isIntervening();

  if (!intervening) {
    unprecedented = nonTerminalNode.isUnprecedented();
  }

  return unprecedented;
}

function isWhollyUnprecedented(nonTerminalNode) {
  let whollyUnprecedented = false;

  const unprecedented = isUnprecedented(nonTerminalNode);

  if (unprecedented) {
    whollyUnprecedented = true;
  } else {
    nonTerminalNode.forEachChildNonTerminalNode((childNonTerminalNode) => {
      whollyUnprecedented = whollyUnprecedented || isWhollyUnprecedented(childNonTerminalNode);
    });
  }

  return whollyUnprecedented;
}
