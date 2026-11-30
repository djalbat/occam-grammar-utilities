"use strict";

const { testUtilities } = require("occam-parsers"),
      { parserUtilities } = require("occam-parsers");

const { BasicLexer, BasicParser, eliminateLeftRecursion } = require("../lib");  ///

const { rewrittenBNFFromRules } = require("./helpers/bnf"),
      { checkParentNodes, checkDescendentNodes } = require("./helpers/node");

const { rulesFromBNF } = parserUtilities,
      { nodeFromRulesAndTokens, compareParseTreeStrings, tokensFromEntriesAndContent, parseTreeStringFromNodeAndTokens } = testUtilities;

describe("Rewrites", () => {
  const entries = [
    {
      "unassigned": "^[^\\s]"
    }
  ];

  describe("a cycle of length one", () => {
    let bnf = `
  
     S  ::= ( T ... <END_OF_LINE> ) ;
      
     T. ::= T "g"
      
          | "e"
          
          ;
        
    `;

    let node,
      rules,
      tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                          
        S   ::= ( T ... <END_OF_LINE> ) ;
        
        T   ::= _T ;
        
        _T. ::= T_ T~? ;
        
        T_. ::= "e" ;
        
        T~. ::= "g" ( T~ | ε ) ;
        
     `));
    });

    describe("content with one token", () => {
      const content = `e
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                    
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "e"[unassigned] [0]              
                                          
       `));
      });
    });

    describe("content with two tokens", () => {
      const content = `eg
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
          
                                         S [0]                 
                                           |                   
                             ----------------------------      
                             |                          |      
                          T. [0]                  <END_OF_LINE>
                             |                                 
                   ---------------------                       
                   |                   |                       
                T. [0]        "g"[unassigned] [0]              
                   |                                           
          "e"[unassigned] [0]                                  
                                          
       `));
      });
    });

    describe("content with three tokens", () => {
      const content = `egg
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                    
                                                          S [0]                    
                                                            |                      
                                            ---------------------------------      
                                            |                               |      
                                         T. [0]                       <END_OF_LINE>
                                            |                                      
                             -------------------------------                       
                             |                             |                       
                          T. [0]                  "g"[unassigned] [0]              
                             |                                                     
                   ---------------------                                           
                   |                   |                                           
                T. [0]        "g"[unassigned] [0]                                  
                   |                                                               
          "e"[unassigned] [0]                                                      
                                          
       `));
      });
    });

    describe("content with four tokens", () => {
      const content = `eggg
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                              
                                                                             S [0]                     
                                                                               |                       
                                                              -----------------------------------      
                                                              |                                 |      
                                                           T. [0]                         <END_OF_LINE>
                                                              |                                        
                                            ------------------------------------                       
                                            |                                  |                       
                                         T. [0]                       "g"[unassigned] [0]              
                                            |                                                          
                             -------------------------------                                           
                             |                             |                                           
                          T. [0]                  "g"[unassigned] [0]                                  
                             |                                                                         
                   ---------------------                                                               
                   |                   |                                                               
                T. [0]        "g"[unassigned] [0]                                                      
                   |                                                                                   
          "e"[unassigned] [0]                                                                          
                                          
       `));
      });
    });
  });

  describe("a cycle of length one with precedence", () => {
    let bnf = `
  
     S  ::= ( T ... <END_OF_LINE> ) ;
      
     T. ::= T "g" (-1)
      
          | "e"    (2)
          
          ;
        
    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                          
        S   ::= ( T ... <END_OF_LINE> ) ;
        
        T   ::= _T ;
        
        _T. ::= T_ T~? ;
        
        T_. ::= "e" (2) ;
        
        T~. ::= "g" ( T~ | ε ) (-1) ;
        
     `));
    });

    describe("content with one token", () => {
      const content = `e
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                    
                          S [0]            
                            |              
                   ------------------      
                   |                |      
              T. [0] (2)      <END_OF_LINE>
                   |                       
          "e"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with two tokens", () => {
      const content = `eg
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                  
                                         S [0]                 
                                           |                   
                             ----------------------------      
                             |                          |      
                        T. [0] (-1)               <END_OF_LINE>
                             |                                 
                   ---------------------                       
                   |                   |                       
              T. [0] (2)      "g"[unassigned] [0]              
                   |                                           
          "e"[unassigned] [0]                                  
             
        `));
      });
    });

    describe("content with three tokens", () => {
      const content = `egg
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                  
                                                          S [0]                    
                                                            |                      
                                            ---------------------------------      
                                            |                               |      
                                       T. [0] (-1)                    <END_OF_LINE>
                                            |                                      
                             -------------------------------                       
                             |                             |                       
                        T. [0] (-1)               "g"[unassigned] [0]              
                             |                                                     
                   ---------------------                                           
                   |                   |                                           
              T. [0] (2)      "g"[unassigned] [0]                                  
                   |                                                               
          "e"[unassigned] [0]                                                      
             
       `));
      });
    });
  });

  describe("a cycle of length one with incidental rules", () => {
    let bnf = `
  
      S   ::= ( T ... <END_OF_LINE> ) ;
        
      T.  ::= T G
        
            | E
            
            ;
          
      G.. ::= "g" ;
          
      E   ::= "e" ;
        
    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                  
        S    ::= ( T ... <END_OF_LINE> ) ;
        
        T    ::= _T ;
        
        G..  ::= "g" ;
        
        E    ::= "e" ;
        
        _T.  ::= T_ T~? ;
        
        T_.  ::= _E ;
        
        T~.  ::= _G ( T~ | ε ) ;
        
        _G.. ::= "g" ;
        
        _E   ::= "e" ;

     `));
    });

    describe("content with one token", () => {
      const content = `e
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                              
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
                 E [0]                     
                   |                       
          "e"[unassigned] [0]              
                                          
       `));
      });
    });

    describe("content with two tokens", () => {
      const content = `eg
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                    
                                         S [0]                 
                                           |                   
                             ----------------------------      
                             |                          |      
                          T. [0]                  <END_OF_LINE>
                             |                                 
                   ---------------------                       
                   |                   |                       
                T. [0]              G.. [0]                    
                   |                   |                       
                 E [0]        "g"[unassigned] [0]              
                   |                                           
          "e"[unassigned] [0]                                  
                                          
       `));
      });
    });
  });

  describe("a cycle of length one with right recursion", () => {
    let bnf = `
  
     S ::= ( T ... <END_OF_LINE> ) ;
      
     T. ::= T "+" T
      
          | .
          
          ;
        
    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                          
        S   ::= ( T ... <END_OF_LINE> ) ;
        
        T   ::= _T ;
        
        _T. ::= T_ T~? ;
        
        T_. ::= . ;
        
        T~. ::= "+" _T ;
        
     `));
    });

    describe("content with one token", () => {
      const content = `x
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                    
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "x"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with three tokens", () => {
      const content = `x + y
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                    
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                    T. [0]                            <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
                T. [0]        "+"[unassigned] [0]       T. [0]                     
                   |                                       |                       
          "x"[unassigned] [0]                     "y"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with five tokens", () => {
      const content = `x + y + z
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                  
                                                                                 S [0]                                     
                                                                                   |                                       
                                                 --------------------------------------------------------------------      
                                                 |                                                                  |      
                                              T. [0]                                                          <END_OF_LINE>
                                                 |                                                                         
                   -------------------------------------------------------------                                           
                   |                   |                                       |                                           
                T. [0]        "+"[unassigned] [0]                           T. [0]                                         
                   |                                                           |                                           
          "x"[unassigned] [0]                              -----------------------------------------                       
                                                           |                   |                   |                       
                                                        T. [0]        "+"[unassigned] [0]       T. [0]                     
                                                           |                                       |                       
                                                  "y"[unassigned] [0]                     "z"[unassigned] [0]              
                                                                
       `));
      });
    });
  });

  describe("a cycle of length one with right recursion and a cut", () => {
    let bnf = `
  
       S ::= ( T ... <END_OF_LINE> ) ;
      
       T. ::= T "+" \` T
        
            | .
            
            ;
        
    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                                  
        S   ::= ( T ... <END_OF_LINE> ) ;
        
        T   ::= _T ;
        
        _T. ::= T_ T~? ;
        
        T_. ::= . ;
        
        T~. ::= "+" \` _T ;
        
     `));
    });

    describe("content with one token", () => {
      const content = `x
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                              
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "x"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with three tokens", () => {
      const content = `x + y
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                  
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                    T. [0]                            <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
                T. [0]        "+"[unassigned] [0]       T. [0]                     
                   |                                       |                       
          "x"[unassigned] [0]                     "y"[unassigned] [0]              
                        
       `));
      });
    });

    describe("content with five tokens", () => {
      const content = `x + y + z
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                
                                                                                 S [0]                                     
                                                                                   |                                       
                                                 --------------------------------------------------------------------      
                                                 |                                                                  |      
                                              T. [0]                                                          <END_OF_LINE>
                                                 |                                                                         
                   -------------------------------------------------------------                                           
                   |                   |                                       |                                           
                T. [0]        "+"[unassigned] [0]                           T. [0]                                         
                   |                                                           |                                           
          "x"[unassigned] [0]                              -----------------------------------------                       
                                                           |                   |                   |                       
                                                        T. [0]        "+"[unassigned] [0]       T. [0]                     
                                                           |                                       |                       
                                                  "y"[unassigned] [0]                     "z"[unassigned] [0]              
         
       `));
      });
    });

    describe("content with seven tokens", () => {
      const content = `x + y + z + w
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                
                                                                                                       S [0]                                                       
                                                                                                         |                                                         
                                                      -------------------------------------------------------------------------------------------------------      
                                                      |                                                                                                     |      
                                                   T. [0]                                                                                             <END_OF_LINE>
                                                      |                                                                                                            
                   -----------------------------------------------------------------------                                                                         
                   |                   |                                                 |                                                                         
                T. [0]        "+"[unassigned] [0]                                     T. [0]                                                                       
                   |                                                                     |                                                                         
          "x"[unassigned] [0]                              -------------------------------------------------------------                                           
                                                           |                   |                                       |                                           
                                                        T. [0]        "+"[unassigned] [0]                           T. [0]                                         
                                                           |                                                           |                                           
                                                  "y"[unassigned] [0]                              -----------------------------------------                       
                                                                                                   |                   |                   |                       
                                                                                                T. [0]        "+"[unassigned] [0]       T. [0]                     
                                                                                                   |                                       |                       
                                                                                          "z"[unassigned] [0]                     "w"[unassigned] [0]              
          
       `));
      });
    });
  });

  describe("a cycle of length one with right recursion, a cut and intermediate recursion", () => {
    let bnf = `
  
     S  ::= ( T ... <END_OF_LINE> ) ;
      
     T. ::= T "?" \` T ":" T
      
          | .
          
          ;
        
    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                                                  
        S   ::= ( T ... <END_OF_LINE> ) ;
        
        T   ::= _T ;
        
        _T. ::= T_ T~? ;
        
        T_. ::= . ;
        
        T~. ::= "?" \` _T ":" _T ;
        
     `));
    });

    describe("content with one token", () => {
      const content = `x
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                        
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "x"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with nine tokens", () => {
      const content = `x ? y : z ? u : w
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                
                                                                                                                                        S [0]                                                              
                                                                                                                                          |                                                                
                                                                               ----------------------------------------------------------------------------------------------------------------------      
                                                                               |                                                                                                                    |      
                                                                            T. [0]                                                                                                            <END_OF_LINE>
                                                                               |                                                                                                                           
                   -------------------------------------------------------------------------------------------------------------------------                                                               
                   |                   |                   |                   |                                                           |                                                               
                T. [0]        "?"[unassigned] [0]       T. [0]        ":"[unassigned] [0]                                               T. [0]                                                             
                   |                                       |                                                                               |                                                               
          "x"[unassigned] [0]                     "y"[unassigned] [0]                              ---------------------------------------------------------------------------------                       
                                                                                                   |                   |                   |                   |                   |                       
                                                                                                T. [0]        "?"[unassigned] [0]       T. [0]        ":"[unassigned] [0]       T. [0]                     
                                                                                                   |                                       |                                       |                       
                                                                                          "z"[unassigned] [0]                     "u"[unassigned] [0]                     "w"[unassigned] [0]              
          
       `));
      });
    });
  });

  describe("a cycle of length one with right recursion, precedence, one definition with a cut and the other without", () => {
    let bnf = `
  
     S  ::= ( T ... <END_OF_LINE> ) ;
      
     T. ::= T "+" \` T (-10)
      
          | T "^" T     (20)
      
          | /[a-z0-9]/
          
          ;
        
    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                                          
        S   ::= ( T ... <END_OF_LINE> ) ;
        
        T   ::= _T ;
        
        _T. ::= T_ T~? ;
        
        T_. ::= /[a-z0-9]/ ;
        
        T~. ::= "+" \` _T (-10)
          
              | "^" _T     (20)
          
              ;
                      
     `));
    });

    describe("content with one token", () => {
      const content = `x
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                              
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "x"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with three tokens around the cut", () => {
      const content = `x + y
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                            
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                 T. [0] (-10)                         <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
                T. [0]        "+"[unassigned] [0]       T. [0]                     
                   |                                       |                       
          "x"[unassigned] [0]                     "y"[unassigned] [0]              
                        
       `));
      });
    });

    describe("content with three tokens away from the cut", () => {
      const content = `x ^ y
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                            
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                  T. [0] (20)                         <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
                T. [0]        "^"[unassigned] [0]       T. [0]                     
                   |                                       |                       
          "x"[unassigned] [0]                     "y"[unassigned] [0]              
                        
       `));
      });
    });

    describe("content with five tokens one side of the cut", () => {
      const content = `x + y ^ z
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                              
                                                                                 S [0]                                     
                                                                                   |                                       
                                                 --------------------------------------------------------------------      
                                                 |                                                                  |      
                                           T. [0] (-10)                                                       <END_OF_LINE>
                                                 |                                                                         
                   -------------------------------------------------------------                                           
                   |                   |                                       |                                           
                T. [0]        "+"[unassigned] [0]                         T. [0] (20)                                      
                   |                                                           |                                           
          "x"[unassigned] [0]                              -----------------------------------------                       
                                                           |                   |                   |                       
                                                        T. [0]        "^"[unassigned] [0]       T. [0]                     
                                                           |                                       |                       
                                                  "y"[unassigned] [0]                     "z"[unassigned] [0]              
                    
       `));
      });
    });

    describe("content with five tokens the other side of the cut", () => {
      const content = `x ^ y + z
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                      
                                                                                           S [0]                           
                                                                                             |                             
                                                                     ------------------------------------------------      
                                                                     |                                              |      
                                                               T. [0] (-10)                                   <END_OF_LINE>
                                                                     |                                                     
                                       -------------------------------------------------------------                       
                                       |                                       |                   |                       
                                  T. [0] (20)                         "+"[unassigned] [0]       T. [0]                     
                                       |                                                           |                       
                   -----------------------------------------                              "z"[unassigned] [0]              
                   |                   |                   |                                                               
                T. [0]        "^"[unassigned] [0]       T. [0]                                                             
                   |                                       |                                                               
          "x"[unassigned] [0]                     "y"[unassigned] [0]                                                      
          
       `));
      });
    });
  });

  describe("a cycle of length one with right recursion, together with definitions suitable to parsing polynomials", () => {
    let bnf = `
  
     S  ::= ( T ... <END_OF_LINE> ) ;
      
     T. ::= T "+" \` T           (-10)
      
          | T<NO_WHITESPACE>T    (-20)
      
          | T "^" T               (30)
      
          | /[a-z0-9]/
          
          ;
        
    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                                                                  
        S   ::= ( T ... <END_OF_LINE> ) ;
        
        T   ::= _T ;
        
        _T. ::= T_ T~? ;
        
        T_. ::= /[a-z0-9]/ ;
        
        T~. ::= "+" \` _T (-10)
            
              | <NO_WHITESPACE> _T (-20)
            
              | "^" _T (30)
        
              ;
      
     `));
    });

    describe("content with one token", () => {
      const content = `1
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                        
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "1"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with two compound tokens", () => {
      const content = `12
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                  
                                                     S [0]                     
                                                       |                       
                                     ------------------------------------      
                                     |                                  |      
                               T. [0] (-20)                       <END_OF_LINE>
                                     |                                         
                   -------------------------------------                       
                   |                 |                 |                       
                T. [0]        <NO_WHITESPACE>       T. [0]                     
                   |                                   |                       
          "1"[unassigned] [0]                 "2"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with two exponential tokens.", () => {
      const content = `x^2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                          
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                  T. [0] (30)                         <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
                T. [0]        "^"[unassigned] [0]       T. [0]                     
                   |                                       |                       
          "x"[unassigned] [0]                     "2"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with three compound exponential tokens.", () => {
      const content = `3x^2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                          
                                                                              S [0]                                    
                                                                                |                                      
                                               ------------------------------------------------------------------      
                                               |                                                                |      
                                         T. [0] (-20)                                                     <END_OF_LINE>
                                               |                                                                       
                   ---------------------------------------------------------                                           
                   |                 |                                     |                                           
                T. [0]        <NO_WHITESPACE>                         T. [0] (30)                                      
                   |                                                       |                                           
          "3"[unassigned] [0]                          -----------------------------------------                       
                                                       |                   |                   |                       
                                                    T. [0]        "^"[unassigned] [0]       T. [0]                     
                                                       |                                       |                       
                                              "x"[unassigned] [0]                     "2"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with two compound tokens then one separate token", () => {
      const content = `2x + 1
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                      
                                                                                       S [0]                           
                                                                                         |                             
                                                                  -----------------------------------------------      
                                                                  |                                             |      
                                                            T. [0] (-10)                                  <END_OF_LINE>
                                                                  |                                                    
                                     -----------------------------------------------------------                       
                                     |                                     |                   |                       
                               T. [0] (-20)                       "+"[unassigned] [0]       T. [0]                     
                                     |                                                         |                       
                   -------------------------------------                              "1"[unassigned] [0]              
                   |                 |                 |                                                               
                T. [0]        <NO_WHITESPACE>       T. [0]                                                             
                   |                                   |                                                               
          "2"[unassigned] [0]                 "x"[unassigned] [0]                                                      
             
       `));
      });
    });

    describe("content with one separate token then two compound tokens.", () => {
      const content = `1 + 2x
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                          
                                                                              S [0]                                    
                                                                                |                                      
                                                -----------------------------------------------------------------      
                                                |                                                               |      
                                          T. [0] (-10)                                                    <END_OF_LINE>
                                                |                                                                      
                   -----------------------------------------------------------                                         
                   |                   |                                     |                                         
                T. [0]        "+"[unassigned] [0]                      T. [0] (-20)                                    
                   |                                                         |                                         
          "1"[unassigned] [0]                              -------------------------------------                       
                                                           |                 |                 |                       
                                                        T. [0]        <NO_WHITESPACE>       T. [0]                     
                                                           |                                   |                       
                                                  "2"[unassigned] [0]                 "x"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with two compound tokens the two separate tokens.", () => {
      const content = `3x + 4 + 2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                                        
                                                                                                                             S [0]                             
                                                                                                                               |                               
                                                                                                     ----------------------------------------------------      
                                                                                                     |                                                  |      
                                                                                               T. [0] (-10)                                       <END_OF_LINE>
                                                                                                     |                                                         
                                                                  ----------------------------------------------------------------------                       
                                                                  |                                                |                   |                       
                                                            T. [0] (-10)                                  "+"[unassigned] [0]       T. [0]                     
                                                                  |                                                                    |                       
                                     -----------------------------------------------------------                              "2"[unassigned] [0]              
                                     |                                     |                   |                                                               
                               T. [0] (-20)                       "+"[unassigned] [0]       T. [0]                                                             
                                     |                                                         |                                                               
                   -------------------------------------                              "4"[unassigned] [0]                                                      
                   |                 |                 |                                                                                                       
                T. [0]        <NO_WHITESPACE>       T. [0]                                                                                                     
                   |                                   |                                                                                                       
          "3"[unassigned] [0]                 "x"[unassigned] [0]                                                                                              
             
       `));
      });
    });

    describe("content with one separate token then three compound exponential tokens.", () => {
      const content = `1 + 3x^2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                          
                                                                                                     S [0]                                                     
                                                                                                       |                                                       
                                                     ----------------------------------------------------------------------------------------------------      
                                                     |                                                                                                  |      
                                               T. [0] (-10)                                                                                       <END_OF_LINE>
                                                     |                                                                                                         
                   ---------------------------------------------------------------------                                                                       
                   |                   |                                               |                                                                       
                T. [0]        "+"[unassigned] [0]                                T. [0] (-20)                                                                  
                   |                                                                   |                                                                       
          "1"[unassigned] [0]                              ---------------------------------------------------------                                           
                                                           |                 |                                     |                                           
                                                        T. [0]        <NO_WHITESPACE>                         T. [0] (30)                                      
                                                           |                                                       |                                           
                                                  "3"[unassigned] [0]                          -----------------------------------------                       
                                                                                               |                   |                   |                       
                                                                                            T. [0]        "^"[unassigned] [0]       T. [0]                     
                                                                                               |                                       |                       
                                                                                      "x"[unassigned] [0]                     "2"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with three compound exponential tokens then two compound tokens.", () => {
      const content = `3x^2 + 4x
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                    
                                                                                                                                              S [0]                                                
                                                                                                                                                |                                                  
                                                                                                    -----------------------------------------------------------------------------------------      
                                                                                                    |                                                                                       |      
                                                                                              T. [0] (-10)                                                                            <END_OF_LINE>
                                                                                                    |                                                                                              
                                               -----------------------------------------------------------------------------------------------------------                                         
                                               |                                                                   |                                     |                                         
                                         T. [0] (-20)                                                     "+"[unassigned] [0]                      T. [0] (-20)                                    
                                               |                                                                                                         |                                         
                   ---------------------------------------------------------                                                           -------------------------------------                       
                   |                 |                                     |                                                           |                 |                 |                       
                T. [0]        <NO_WHITESPACE>                         T. [0] (30)                                                   T. [0]        <NO_WHITESPACE>       T. [0]                     
                   |                                                       |                                                           |                                   |                       
          "3"[unassigned] [0]                          -----------------------------------------                              "4"[unassigned] [0]                 "x"[unassigned] [0]              
                                                       |                   |                   |                                                                                                   
                                                    T. [0]        "^"[unassigned] [0]       T. [0]                                                                                                 
                                                       |                                       |                                                                                                   
                                              "x"[unassigned] [0]                     "2"[unassigned] [0]                                                                                          
             
       `));
      });
    });

    describe("content with three compound exponential tokens then two compound tokens then a singnle token.", () => {
      const content = `3x^2 + 4x + 1
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                                        
                                                                                                                                                                                              S [0]                                        
                                                                                                                                                                                                |                                          
                                                                                                                                                            -------------------------------------------------------------------------      
                                                                                                                                                            |                                                                       |      
                                                                                                                                                      T. [0] (-10)                                                            <END_OF_LINE>
                                                                                                                                                            |                                                                              
                                                                                                    ----------------------------------------------------------------------------------------------------------------                       
                                                                                                    |                                                                                          |                   |                       
                                                                                              T. [0] (-10)                                                                            "+"[unassigned] [0]       T. [0]                     
                                                                                                    |                                                                                                              |                       
                                               -----------------------------------------------------------------------------------------------------------                                                "1"[unassigned] [0]              
                                               |                                                                   |                                     |                                                                                 
                                         T. [0] (-20)                                                     "+"[unassigned] [0]                      T. [0] (-20)                                                                            
                                               |                                                                                                         |                                                                                 
                   ---------------------------------------------------------                                                           -------------------------------------                                                               
                   |                 |                                     |                                                           |                 |                 |                                                               
                T. [0]        <NO_WHITESPACE>                         T. [0] (30)                                                   T. [0]        <NO_WHITESPACE>       T. [0]                                                             
                   |                                                       |                                                           |                                   |                                                               
          "3"[unassigned] [0]                          -----------------------------------------                              "4"[unassigned] [0]                 "x"[unassigned] [0]                                                      
                                                       |                   |                   |                                                                                                                                           
                                                    T. [0]        "^"[unassigned] [0]       T. [0]                                                                                                                                         
                                                       |                                       |                                                                                                                                           
                                              "x"[unassigned] [0]                     "2"[unassigned] [0]                                                                                                                                  
             
       `));
      });
    });
  });

  describe("a cycle of length two", () => {
    let bnf = `
  
      S   ::= ( T ... <END_OF_LINE> ) ;
        
      T.  ::= A "g"
        
            | "e"
            
            ;
                  
      A.. ::= T ;

    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                          
        S    ::= ( T ... <END_OF_LINE> ) ;
        
        T    ::= _T ;
        
        A..  ::= T ;
        
        T_.  ::= "e" ;
        
        _T.  ::= T_ A~? ;
        
        A~.. ::= ~T ;
        
        ~T.  ::= "g" ( A~ | ε ) ;
        
        _A.. ::= _T ;

     `));
    });

    describe("content with one token", () => {
      const content = `e
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                          
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "e"[unassigned] [0]              
                                            
       `));
      });
    });

    describe("content with two tokens", () => {
      const content = `eg
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                
                                         S [0]                 
                                           |                   
                             ----------------------------      
                             |                          |      
                          T. [0]                  <END_OF_LINE>
                             |                                 
                   ---------------------                       
                   |                   |                       
                A.. [0]       "g"[unassigned] [0]              
                   |                                           
                T. [0]                                         
                   |                                           
          "e"[unassigned] [0]                                  
                                            
       `));
      });
    });

    describe("content with three tokens", () => {
      const content = `egg
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                          
                                                          S [0]                    
                                                            |                      
                                            ---------------------------------      
                                            |                               |      
                                         T. [0]                       <END_OF_LINE>
                                            |                                      
                             -------------------------------                       
                             |                             |                       
                          A.. [0]                 "g"[unassigned] [0]              
                             |                                                     
                          T. [0]                                                   
                             |                                                     
                   ---------------------                                           
                   |                   |                                           
                A.. [0]       "g"[unassigned] [0]                                  
                   |                                                               
                T. [0]                                                             
                   |                                                               
          "e"[unassigned] [0]                                                      
                                            
       `));
      });
    });

    describe("content with four tokens", () => {
      const content = `eggg
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                    
                                                                             S [0]                     
                                                                               |                       
                                                              -----------------------------------      
                                                              |                                 |      
                                                           T. [0]                         <END_OF_LINE>
                                                              |                                        
                                            ------------------------------------                       
                                            |                                  |                       
                                         A.. [0]                      "g"[unassigned] [0]              
                                            |                                                          
                                         T. [0]                                                        
                                            |                                                          
                             -------------------------------                                           
                             |                             |                                           
                          A.. [0]                 "g"[unassigned] [0]                                  
                             |                                                                         
                          T. [0]                                                                       
                             |                                                                         
                   ---------------------                                                               
                   |                   |                                                               
                A.. [0]       "g"[unassigned] [0]                                                      
                   |                                                                                   
                T. [0]                                                                                 
                   |                                                                                   
          "e"[unassigned] [0]                                                                          
                                            
       `));
      });
    });
  });

  describe("a cycle of length two with precedence", () => {
    let bnf = `
  
      S   ::= ( T ... <END_OF_LINE> ) ;
        
      T.  ::= A "g" (-1)
        
            | "e" (2)
            
            ;
                  
      A.. ::= T ( ) ;

    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                                                  
        S    ::= ( T ... <END_OF_LINE> ) ;
        
        T    ::= _T ;
        
        A..  ::= T ( ) ;
        
        T_.  ::= "e" (2) ;
        
        _T.  ::= T_ A~? ;
        
        A~.. ::= ~T ( ) ;
        
        ~T.  ::= "g" ( A~ | ε ) (-1) ;
        
        _A.. ::= _T ( ) ;
                  
     `));
    });

    describe("content with one token", () => {
      const content = `e
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                          
                          S [0]            
                            |              
                   ------------------      
                   |                |      
              T. [0] (2)      <END_OF_LINE>
                   |                       
          "e"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with two tokens", () => {
      const content = `eg
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                              
                                         S [0]                 
                                           |                   
                             ----------------------------      
                             |                          |      
                        T. [0] (-1)               <END_OF_LINE>
                             |                                 
                   ---------------------                       
                   |                   |                       
              A.. [0] ( )     "g"[unassigned] [0]              
                   |                                           
              T. [0] (2)                                       
                   |                                           
          "e"[unassigned] [0]                                  
                                            
       `));
      });
    });

    describe("content with three tokens", () => {
      const content = `egg
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
          
                                                          S [0]                    
                                                            |                      
                                            ---------------------------------      
                                            |                               |      
                                       T. [0] (-1)                    <END_OF_LINE>
                                            |                                      
                             -------------------------------                       
                             |                             |                       
                        A.. [0] ( )               "g"[unassigned] [0]              
                             |                                                     
                        T. [0] (-1)                                                
                             |                                                     
                   ---------------------                                           
                   |                   |                                           
              A.. [0] ( )     "g"[unassigned] [0]                                  
                   |                                                               
              T. [0] (2)                                                           
                   |                                                               
          "e"[unassigned] [0]                                                      
                                                                
       `));
      });
    });
  });

  describe("a cycle of length two with right recursion", () => {
    let bnf = `
  
      S   ::= ( T ... <END_OF_LINE> ) ;
        
      T.  ::= A "+" A
        
            | .
            
            ;
          
      A.. ::= T ( ) ;
      
    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                                                                  
        S    ::= ( T ... <END_OF_LINE> ) ;
        
        T    ::= _T ;
        
        A..  ::= T ( ) ;
        
        T_.  ::= . ;
        
        _T.  ::= T_ A~? ;
        
        A~.. ::= ~T ( ) ;
        
        ~T.  ::= "+" _A ;
        
        _A.. ::= _T ( ) ;

     `));
    });

    describe("content with one token", () => {
      const content = `x
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                    
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "x"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with three tokens", () => {
      const content = `x + y
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                        
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                    T. [0]                            <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
              A.. [0] ( )     "+"[unassigned] [0]     A.. [0] ( )                  
                   |                                       |                       
                T. [0]                                  T. [0]                     
                   |                                       |                       
          "x"[unassigned] [0]                     "y"[unassigned] [0]              

       `));
      });
    });

    describe("content with five tokens", () => {
      const content = `x + y + z
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                            
                                                                                 S [0]                                     
                                                                                   |                                       
                                                 --------------------------------------------------------------------      
                                                 |                                                                  |      
                                              T. [0]                                                          <END_OF_LINE>
                                                 |                                                                         
                   -------------------------------------------------------------                                           
                   |                   |                                       |                                           
              A.. [0] ( )     "+"[unassigned] [0]                         A.. [0] ( )                                      
                   |                                                           |                                           
                T. [0]                                                      T. [0]                                         
                   |                                                           |                                           
          "x"[unassigned] [0]                              -----------------------------------------                       
                                                           |                   |                   |                       
                                                      A.. [0] ( )     "+"[unassigned] [0]     A.. [0] ( )                  
                                                           |                                       |                       
                                                        T. [0]                                  T. [0]                     
                                                           |                                       |                       
                                                  "y"[unassigned] [0]                     "z"[unassigned] [0]              
                                                                
       `));
      });
    });
  });

  describe("a cycle of length two with right recursion and a cut", () => {
    let bnf = `
  
      S   ::= ( T ... <END_OF_LINE> ) ;
        
      T.  ::= A "+" \` A
        
            | .
            
            ;
          
      A.. ::= T ( ) ;

    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                                                                          
        S    ::= ( T ... <END_OF_LINE> ) ;
        
        T    ::= _T ;
        
        A..  ::= T ( ) ;
        
        T_.  ::= . ;
        
        _T.  ::= T_ A~? ;
        
        A~.. ::= ~T ( ) ;
        
        ~T.  ::= "+" \` _A ;
        
        _A.. ::= _T ( ) ;

     `));
    });

    describe("content with one token", () => {
      const content = `x
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                              
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "x"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with three tokens", () => {
      const content = `x + y
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                            
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                    T. [0]                            <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
              A.. [0] ( )     "+"[unassigned] [0]     A.. [0] ( )                  
                   |                                       |                       
                T. [0]                                  T. [0]                     
                   |                                       |                       
          "x"[unassigned] [0]                     "y"[unassigned] [0]              
                        
       `));
      });
    });

    describe("content with five tokens", () => {
      const content = `x + y + z
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                          
                                                                                 S [0]                                     
                                                                                   |                                       
                                                 --------------------------------------------------------------------      
                                                 |                                                                  |      
                                              T. [0]                                                          <END_OF_LINE>
                                                 |                                                                         
                   -------------------------------------------------------------                                           
                   |                   |                                       |                                           
              A.. [0] ( )     "+"[unassigned] [0]                         A.. [0] ( )                                      
                   |                                                           |                                           
                T. [0]                                                      T. [0]                                         
                   |                                                           |                                           
          "x"[unassigned] [0]                              -----------------------------------------                       
                                                           |                   |                   |                       
                                                      A.. [0] ( )     "+"[unassigned] [0]     A.. [0] ( )                  
                                                           |                                       |                       
                                                        T. [0]                                  T. [0]                     
                                                           |                                       |                       
                                                  "y"[unassigned] [0]                     "z"[unassigned] [0]              
         
       `));
      });
    });

    describe("content with seven tokens", () => {
      const content = `x + y + z + w
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                          
                                                                                                       S [0]                                                       
                                                                                                         |                                                         
                                                      -------------------------------------------------------------------------------------------------------      
                                                      |                                                                                                     |      
                                                   T. [0]                                                                                             <END_OF_LINE>
                                                      |                                                                                                            
                   -----------------------------------------------------------------------                                                                         
                   |                   |                                                 |                                                                         
              A.. [0] ( )     "+"[unassigned] [0]                                   A.. [0] ( )                                                                    
                   |                                                                     |                                                                         
                T. [0]                                                                T. [0]                                                                       
                   |                                                                     |                                                                         
          "x"[unassigned] [0]                              -------------------------------------------------------------                                           
                                                           |                   |                                       |                                           
                                                      A.. [0] ( )     "+"[unassigned] [0]                         A.. [0] ( )                                      
                                                           |                                                           |                                           
                                                        T. [0]                                                      T. [0]                                         
                                                           |                                                           |                                           
                                                  "y"[unassigned] [0]                              -----------------------------------------                       
                                                                                                   |                   |                   |                       
                                                                                              A.. [0] ( )     "+"[unassigned] [0]     A.. [0] ( )                  
                                                                                                   |                                       |                       
                                                                                                T. [0]                                  T. [0]                     
                                                                                                   |                                       |                       
                                                                                          "z"[unassigned] [0]                     "w"[unassigned] [0]              
          
       `));
      });
    });
  });

  describe("a cycle of length two with an isolsated incidental rule name part", () => {
    let bnf = `
  
      S  ::= ( T ... <END_OF_LINE> ) ;
      
      T  ::= "(" (A) ")" 
       
           |  V
      
           ;        
      
      A  ::=  T ( ) 
      
           |  Y ( ) 
      
           ;
      
      Y. ::=  /[a-z]/ ;
      
      V. ::= /[A-Z]/ ;
              
    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                                  
        S  ::= ( T ... <END_OF_LINE> ) ;
        
        T  ::= "(" (A) ")"
            
             | V
        
             ;
        
        A  ::= T ( )
            
             | Y ( )
        
             ;
        
        Y. ::= /[a-z]/ ;
        
        V. ::= /[A-Z]/ ;
        
     `));
    });

    describe("content with three tokens", () => {
      const content = `(P)
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                        
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                     T [0]                            <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
          "("[unassigned] [0]     A [0] (( ))     ")"[unassigned] [0]              
                                       |                                           
                                     T [0]                                         
                                       |                                           
                                    V. [0]                                         
                                       |                                           
                              "P"[unassigned] [0]                                  
                                          
       `));
      });
    });
  });

  describe("a cycle of length two with right recursion, a cut and intermediate recursion", () => {
    let bnf = `
  
      S   ::= ( T ... <END_OF_LINE> ) ;
        
      T.  ::= A "?" \` A ":" A
        
            | .
            
            ;
          
      A.. ::= T ( ) ;

    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                                                                                  
        S    ::= ( T ... <END_OF_LINE> ) ;
        
        T    ::= _T ;
        
        A..  ::= T ( ) ;
        
        T_.  ::= . ;
        
        _T.  ::= T_ A~? ;
        
        A~.. ::= ~T ( ) ;
        
        ~T.  ::= "?" \` _A ":" _A ;
        
        _A.. ::= _T ( ) ;
                
      `));
    });

    describe("content with one token", () => {
      const content = `x
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                        
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "x"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with nine tokens", () => {
      const content = `x ? y : z ? u : w
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                          
                                                                                                                                        S [0]                                                              
                                                                                                                                          |                                                                
                                                                               ----------------------------------------------------------------------------------------------------------------------      
                                                                               |                                                                                                                    |      
                                                                            T. [0]                                                                                                            <END_OF_LINE>
                                                                               |                                                                                                                           
                   -------------------------------------------------------------------------------------------------------------------------                                                               
                   |                   |                   |                   |                                                           |                                                               
              A.. [0] ( )     "?"[unassigned] [0]     A.. [0] ( )     ":"[unassigned] [0]                                             A.. [0] ( )                                                          
                   |                                       |                                                                               |                                                               
                T. [0]                                  T. [0]                                                                          T. [0]                                                             
                   |                                       |                                                                               |                                                               
          "x"[unassigned] [0]                     "y"[unassigned] [0]                              ---------------------------------------------------------------------------------                       
                                                                                                   |                   |                   |                   |                   |                       
                                                                                              A.. [0] ( )     "?"[unassigned] [0]     A.. [0] ( )     ":"[unassigned] [0]     A.. [0] ( )                  
                                                                                                   |                                       |                                       |                       
                                                                                                T. [0]                                  T. [0]                                  T. [0]                     
                                                                                                   |                                       |                                       |                       
                                                                                          "z"[unassigned] [0]                     "u"[unassigned] [0]                     "w"[unassigned] [0]              
          
       `));
      });
    });
  });

  describe("a cycle of length two with right recursion, precedence, one definition with a cut and the other without ", () => {
    let bnf = `
  
      S   ::= ( T ... <END_OF_LINE> ) ;
        
      T.  ::= A "+" \` A (-10)
        
            | A "^" A     (20)
        
            | /[a-z0-9]/
            
            ;
          
      A.. ::= T ( ) ;
      
    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                
        S    ::= ( T ... <END_OF_LINE> ) ;
        
        T    ::= _T ;
        
        A..  ::= T ( ) ;
        
        T_.  ::= /[a-z0-9]/ ;
        
        _T.  ::= T_ A~? ;
        
        A~.. ::= ~T ( ) ;
        
        ~T.  ::= "+" \` _A (-10)
            
               | "^" _A (20)
        
               ;
        
        _A.. ::= _T ( ) ;
        
     `));
    });

    describe("content with one token", () => {
      const content = `x
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                              
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "x"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with three tokens around the cut", () => {
      const content = `x + y
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                      
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                 T. [0] (-10)                         <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
              A.. [0] ( )     "+"[unassigned] [0]     A.. [0] ( )                  
                   |                                       |                       
                T. [0]                                  T. [0]                     
                   |                                       |                       
          "x"[unassigned] [0]                     "y"[unassigned] [0]              
                        
       `));
      });
    });

    describe("content with three tokens away from the cut", () => {
      const content = `x ^ y
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                      
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                  T. [0] (20)                         <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
              A.. [0] ( )     "^"[unassigned] [0]     A.. [0] ( )                  
                   |                                       |                       
                T. [0]                                  T. [0]                     
                   |                                       |                       
          "x"[unassigned] [0]                     "y"[unassigned] [0]              
                        
       `));
      });
    });

    describe("content with five tokens one side of the cut", () => {
      const content = `x + y ^ z
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                        
                                                                                 S [0]                                     
                                                                                   |                                       
                                                 --------------------------------------------------------------------      
                                                 |                                                                  |      
                                           T. [0] (-10)                                                       <END_OF_LINE>
                                                 |                                                                         
                   -------------------------------------------------------------                                           
                   |                   |                                       |                                           
              A.. [0] ( )     "+"[unassigned] [0]                         A.. [0] ( )                                      
                   |                                                           |                                           
                T. [0]                                                    T. [0] (20)                                      
                   |                                                           |                                           
          "x"[unassigned] [0]                              -----------------------------------------                       
                                                           |                   |                   |                       
                                                      A.. [0] ( )     "^"[unassigned] [0]     A.. [0] ( )                  
                                                           |                                       |                       
                                                        T. [0]                                  T. [0]                     
                                                           |                                       |                       
                                                  "y"[unassigned] [0]                     "z"[unassigned] [0]              
                    
       `));
      });
    });

    describe("content with five tokens the other side of the cut", () => {
      const content = `x ^ y + z
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                
                                                                                           S [0]                           
                                                                                             |                             
                                                                     ------------------------------------------------      
                                                                     |                                              |      
                                                               T. [0] (-10)                                   <END_OF_LINE>
                                                                     |                                                     
                                       -------------------------------------------------------------                       
                                       |                                       |                   |                       
                                  A.. [0] ( )                         "+"[unassigned] [0]     A.. [0] ( )                  
                                       |                                                           |                       
                                  T. [0] (20)                                                   T. [0]                     
                                       |                                                           |                       
                   -----------------------------------------                              "z"[unassigned] [0]              
                   |                   |                   |                                                               
              A.. [0] ( )     "^"[unassigned] [0]     A.. [0] ( )                                                          
                   |                                       |                                                               
                T. [0]                                  T. [0]                                                             
                   |                                       |                                                               
          "x"[unassigned] [0]                     "y"[unassigned] [0]                                                      
          
       `));
      });
    });
  });

  describe("a cycle of length two with right recursion, together with definitions suitable to parsing polynomials ", () => {
    let bnf = `
  
      S   ::= ( T ... <END_OF_LINE> ) ;
        
      T.  ::= A "+" \` A           (-10)
        
            | A<NO_WHITESPACE>A    (-20)
        
            | A "^" A               (30)
        
            | /[a-z0-9]/
            
            ;
          
      A.. ::= T ( ) ;

    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                                                                  
        S    ::= ( T ... <END_OF_LINE> ) ;
        
        T    ::= _T ;
        
        A..  ::= T ( ) ;
        
        T_.  ::= /[a-z0-9]/ ;
        
        _T.  ::= T_ A~? ;
        
        A~.. ::= ~T ( ) ;
        
        ~T.  ::= "+" \` _A (-10)
            
               | <NO_WHITESPACE> _A (-20)
            
               | "^" _A (30)
        
               ;
        
        _A.. ::= _T ( ) ;
                      
     `));
    });

    describe("content with one token", () => {
      const content = `1
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                        
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "1"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with two compound tokens", () => {
      const content = `12
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                            
                                                     S [0]                     
                                                       |                       
                                     ------------------------------------      
                                     |                                  |      
                               T. [0] (-20)                       <END_OF_LINE>
                                     |                                         
                   -------------------------------------                       
                   |                 |                 |                       
              A.. [0] ( )     <NO_WHITESPACE>     A.. [0] ( )                  
                   |                                   |                       
                T. [0]                              T. [0]                     
                   |                                   |                       
          "1"[unassigned] [0]                 "2"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with two exponential tokens.", () => {
      const content = `x^2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                    
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                  T. [0] (30)                         <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
              A.. [0] ( )     "^"[unassigned] [0]     A.. [0] ( )                  
                   |                                       |                       
                T. [0]                                  T. [0]                     
                   |                                       |                       
          "x"[unassigned] [0]                     "2"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with three compound exponential tokens.", () => {
      const content = `3x^2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                    
                                                                              S [0]                                    
                                                                                |                                      
                                               ------------------------------------------------------------------      
                                               |                                                                |      
                                         T. [0] (-20)                                                     <END_OF_LINE>
                                               |                                                                       
                   ---------------------------------------------------------                                           
                   |                 |                                     |                                           
              A.. [0] ( )     <NO_WHITESPACE>                         A.. [0] ( )                                      
                   |                                                       |                                           
                T. [0]                                                T. [0] (30)                                      
                   |                                                       |                                           
          "3"[unassigned] [0]                          -----------------------------------------                       
                                                       |                   |                   |                       
                                                  A.. [0] ( )     "^"[unassigned] [0]     A.. [0] ( )                  
                                                       |                                       |                       
                                                    T. [0]                                  T. [0]                     
                                                       |                                       |                       
                                              "x"[unassigned] [0]                     "2"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with two compound tokens then one separate token", () => {
      const content = `2x + 1
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                
                                                                                       S [0]                           
                                                                                         |                             
                                                                  -----------------------------------------------      
                                                                  |                                             |      
                                                            T. [0] (-10)                                  <END_OF_LINE>
                                                                  |                                                    
                                     -----------------------------------------------------------                       
                                     |                                     |                   |                       
                                A.. [0] ( )                       "+"[unassigned] [0]     A.. [0] ( )                  
                                     |                                                         |                       
                               T. [0] (-20)                                                 T. [0]                     
                                     |                                                         |                       
                   -------------------------------------                              "1"[unassigned] [0]              
                   |                 |                 |                                                               
              A.. [0] ( )     <NO_WHITESPACE>     A.. [0] ( )                                                          
                   |                                   |                                                               
                T. [0]                              T. [0]                                                             
                   |                                   |                                                               
          "2"[unassigned] [0]                 "x"[unassigned] [0]                                                      
             
       `));
      });
    });

    describe("content with one separate token then two compound tokens.", () => {
      const content = `1 + 2x
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                    
                                                                              S [0]                                    
                                                                                |                                      
                                                -----------------------------------------------------------------      
                                                |                                                               |      
                                          T. [0] (-10)                                                    <END_OF_LINE>
                                                |                                                                      
                   -----------------------------------------------------------                                         
                   |                   |                                     |                                         
              A.. [0] ( )     "+"[unassigned] [0]                       A.. [0] ( )                                    
                   |                                                         |                                         
                T. [0]                                                 T. [0] (-20)                                    
                   |                                                         |                                         
          "1"[unassigned] [0]                              -------------------------------------                       
                                                           |                 |                 |                       
                                                      A.. [0] ( )     <NO_WHITESPACE>     A.. [0] ( )                  
                                                           |                                   |                       
                                                        T. [0]                              T. [0]                     
                                                           |                                   |                       
                                                  "2"[unassigned] [0]                 "x"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with two compound tokens the two separate tokens.", () => {
      const content = `3x + 4 + 2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                                                  
                                                                                                                             S [0]                             
                                                                                                                               |                               
                                                                                                     ----------------------------------------------------      
                                                                                                     |                                                  |      
                                                                                               T. [0] (-10)                                       <END_OF_LINE>
                                                                                                     |                                                         
                                                                  ----------------------------------------------------------------------                       
                                                                  |                                                |                   |                       
                                                             A.. [0] ( )                                  "+"[unassigned] [0]     A.. [0] ( )                  
                                                                  |                                                                    |                       
                                                            T. [0] (-10)                                                            T. [0]                     
                                                                  |                                                                    |                       
                                     -----------------------------------------------------------                              "2"[unassigned] [0]              
                                     |                                     |                   |                                                               
                                A.. [0] ( )                       "+"[unassigned] [0]     A.. [0] ( )                                                          
                                     |                                                         |                                                               
                               T. [0] (-20)                                                 T. [0]                                                             
                                     |                                                         |                                                               
                   -------------------------------------                              "4"[unassigned] [0]                                                      
                   |                 |                 |                                                                                                       
              A.. [0] ( )     <NO_WHITESPACE>     A.. [0] ( )                                                                                                  
                   |                                   |                                                                                                       
                T. [0]                              T. [0]                                                                                                     
                   |                                   |                                                                                                       
          "3"[unassigned] [0]                 "x"[unassigned] [0]                                                                                              
             
       `));
      });
    });

    describe("content with one separate token then three compound exponential tokens.", () => {
      const content = `1 + 3x^2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                    
                                                                                                     S [0]                                                     
                                                                                                       |                                                       
                                                     ----------------------------------------------------------------------------------------------------      
                                                     |                                                                                                  |      
                                               T. [0] (-10)                                                                                       <END_OF_LINE>
                                                     |                                                                                                         
                   ---------------------------------------------------------------------                                                                       
                   |                   |                                               |                                                                       
              A.. [0] ( )     "+"[unassigned] [0]                                 A.. [0] ( )                                                                  
                   |                                                                   |                                                                       
                T. [0]                                                           T. [0] (-20)                                                                  
                   |                                                                   |                                                                       
          "1"[unassigned] [0]                              ---------------------------------------------------------                                           
                                                           |                 |                                     |                                           
                                                      A.. [0] ( )     <NO_WHITESPACE>                         A.. [0] ( )                                      
                                                           |                                                       |                                           
                                                        T. [0]                                                T. [0] (30)                                      
                                                           |                                                       |                                           
                                                  "3"[unassigned] [0]                          -----------------------------------------                       
                                                                                               |                   |                   |                       
                                                                                          A.. [0] ( )     "^"[unassigned] [0]     A.. [0] ( )                  
                                                                                               |                                       |                       
                                                                                            T. [0]                                  T. [0]                     
                                                                                               |                                       |                       
                                                                                      "x"[unassigned] [0]                     "2"[unassigned] [0]              
             
       `));
      });
    });

    describe("content with three compound exponential tokens then two compound tokens.", () => {
      const content = `3x^2 + 4x
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                              
                                                                                                                                              S [0]                                                
                                                                                                                                                |                                                  
                                                                                                    -----------------------------------------------------------------------------------------      
                                                                                                    |                                                                                       |      
                                                                                              T. [0] (-10)                                                                            <END_OF_LINE>
                                                                                                    |                                                                                              
                                               -----------------------------------------------------------------------------------------------------------                                         
                                               |                                                                   |                                     |                                         
                                          A.. [0] ( )                                                     "+"[unassigned] [0]                       A.. [0] ( )                                    
                                               |                                                                                                         |                                         
                                         T. [0] (-20)                                                                                              T. [0] (-20)                                    
                                               |                                                                                                         |                                         
                   ---------------------------------------------------------                                                           -------------------------------------                       
                   |                 |                                     |                                                           |                 |                 |                       
              A.. [0] ( )     <NO_WHITESPACE>                         A.. [0] ( )                                                 A.. [0] ( )     <NO_WHITESPACE>     A.. [0] ( )                  
                   |                                                       |                                                           |                                   |                       
                T. [0]                                                T. [0] (30)                                                   T. [0]                              T. [0]                     
                   |                                                       |                                                           |                                   |                       
          "3"[unassigned] [0]                          -----------------------------------------                              "4"[unassigned] [0]                 "x"[unassigned] [0]              
                                                       |                   |                   |                                                                                                   
                                                  A.. [0] ( )     "^"[unassigned] [0]     A.. [0] ( )                                                                                              
                                                       |                                       |                                                                                                   
                                                    T. [0]                                  T. [0]                                                                                                 
                                                       |                                       |                                                                                                   
                                              "x"[unassigned] [0]                     "2"[unassigned] [0]                                                                                          
             
       `));
      });
    });

    describe("content with three compound exponential tokens then two compound tokens then a singnle token.", () => {
      const content = `3x^2 + 4x + 1
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                                                            
                                                                                                                                                                                              S [0]                                        
                                                                                                                                                                                                |                                          
                                                                                                                                                            -------------------------------------------------------------------------      
                                                                                                                                                            |                                                                       |      
                                                                                                                                                      T. [0] (-10)                                                            <END_OF_LINE>
                                                                                                                                                            |                                                                              
                                                                                                    ----------------------------------------------------------------------------------------------------------------                       
                                                                                                    |                                                                                          |                   |                       
                                                                                               A.. [0] ( )                                                                            "+"[unassigned] [0]     A.. [0] ( )                  
                                                                                                    |                                                                                                              |                       
                                                                                              T. [0] (-10)                                                                                                      T. [0]                     
                                                                                                    |                                                                                                              |                       
                                               -----------------------------------------------------------------------------------------------------------                                                "1"[unassigned] [0]              
                                               |                                                                   |                                     |                                                                                 
                                          A.. [0] ( )                                                     "+"[unassigned] [0]                       A.. [0] ( )                                                                            
                                               |                                                                                                         |                                                                                 
                                         T. [0] (-20)                                                                                              T. [0] (-20)                                                                            
                                               |                                                                                                         |                                                                                 
                   ---------------------------------------------------------                                                           -------------------------------------                                                               
                   |                 |                                     |                                                           |                 |                 |                                                               
              A.. [0] ( )     <NO_WHITESPACE>                         A.. [0] ( )                                                 A.. [0] ( )     <NO_WHITESPACE>     A.. [0] ( )                                                          
                   |                                                       |                                                           |                                   |                                                               
                T. [0]                                                T. [0] (30)                                                   T. [0]                              T. [0]                                                             
                   |                                                       |                                                           |                                   |                                                               
          "3"[unassigned] [0]                          -----------------------------------------                              "4"[unassigned] [0]                 "x"[unassigned] [0]                                                      
                                                       |                   |                   |                                                                                                                                           
                                                  A.. [0] ( )     "^"[unassigned] [0]     A.. [0] ( )                                                                                                                                      
                                                       |                                       |                                                                                                                                           
                                                    T. [0]                                  T. [0]                                                                                                                                         
                                                       |                                       |                                                                                                                                           
                                              "x"[unassigned] [0]                     "2"[unassigned] [0]                                                                                                                                  
             
       `));
      });
    });
  });

  describe("a cycle of length two with right recursion, incidental rules, a cut, precedence and a non-trivial implicit rule", () => {
    let bnf = `

      S   ::= ( T ... <END_OF_LINE> ) ;
  
      T   ::= A "+" \` A (-90)
                              
            | A<NO_WHITESPACE>A (-101)
            
            | V
            
            ;
                                                     
      A.  ::= T ( ) 
      
            | Y ( )
                                             
            ;
  
      V.. ::= /[0-9]/ ; 
  
      Y.. ::= /[a-z]/ ; 

    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                
        S    ::= ( T ... <END_OF_LINE> ) ;
        
        T    ::= _T ;
        
        A.   ::= T ( )
            
               | Y ( )
        
               ;
        
        V..  ::= /[0-9]/ ;
        
        Y..  ::= /[a-z]/ ;
        
        T_   ::= _V ;
        
        _T   ::= T_ A~?
            
               | _A_ A~
        
               ;
        
        _A_. ::= _Y ( ) ;
        
        A~.  ::= ~T ( ) ;
        
        ~T   ::= "+" \` _A (-90)
            
               | <NO_WHITESPACE> _A (-101)
        
               ;
        
        _A.  ::= _T ( )
            
               | _Y ( )
        
               ;
        
        _Y.. ::= /[a-z]/ ;
        
        _V.. ::= /[0-9]/ ;
               
     `));
    });

    describe("content with one numeric token", () => {
      const content = `1
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                    
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                 T [0]        <END_OF_LINE>
                   |                       
                V.. [0]                    
                   |                       
          "1"[unassigned] [0]              

       `));
      });
    });

    describe("content with two numeric tokens", () => {
      const content = `1 + 2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                              
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                  T [0] (-90)                         <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
              A. [0] ( )      "+"[unassigned] [0]     A. [0] ( )                   
                   |                                       |                       
                 T [0]                                   T [0]                     
                   |                                       |                       
                V.. [0]                                 V.. [0]                    
                   |                                       |                       
          "1"[unassigned] [0]                     "2"[unassigned] [0]              

       `));
      });
    });

    describe("content with three numeric tokens", () => {
      const content = `1 + 2 + 3
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                        
                                                                                           S [0]                           
                                                                                             |                             
                                                                     ------------------------------------------------      
                                                                     |                                              |      
                                                                T [0] (-90)                                   <END_OF_LINE>
                                                                     |                                                     
                                       -------------------------------------------------------------                       
                                       |                                       |                   |                       
                                  A. [0] ( )                          "+"[unassigned] [0]     A. [0] ( )                   
                                       |                                                           |                       
                                  T [0] (-90)                                                    T [0]                     
                                       |                                                           |                       
                   -----------------------------------------                                    V.. [0]                    
                   |                   |                   |                                       |                       
              A. [0] ( )      "+"[unassigned] [0]     A. [0] ( )                          "3"[unassigned] [0]              
                   |                                       |                                                               
                 T [0]                                   T [0]                                                             
                   |                                       |                                                               
                V.. [0]                                 V.. [0]                                                            
                   |                                       |                                                               
          "1"[unassigned] [0]                     "2"[unassigned] [0]                                                      

       `));
      });
    });

    describe("content with two charater tokens", () => {
      const content = `a + b
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                        
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                  T [0] (-90)                         <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
              A. [0] ( )      "+"[unassigned] [0]     A. [0] ( )                   
                   |                                       |                       
                Y.. [0]                                 Y.. [0]                    
                   |                                       |                       
          "a"[unassigned] [0]                     "b"[unassigned] [0]              

       `));
      });
    });

    describe("content with three charater tokens", () => {
      const content = `a + b + c
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                  
                                                                                           S [0]                           
                                                                                             |                             
                                                                     ------------------------------------------------      
                                                                     |                                              |      
                                                                T [0] (-90)                                   <END_OF_LINE>
                                                                     |                                                     
                                       -------------------------------------------------------------                       
                                       |                                       |                   |                       
                                  A. [0] ( )                          "+"[unassigned] [0]     A. [0] ( )                   
                                       |                                                           |                       
                                  T [0] (-90)                                                   Y.. [0]                    
                                       |                                                           |                       
                   -----------------------------------------                              "c"[unassigned] [0]              
                   |                   |                   |                                                               
              A. [0] ( )      "+"[unassigned] [0]     A. [0] ( )                                                           
                   |                                       |                                                               
                Y.. [0]                                 Y.. [0]                                                            
                   |                                       |                                                               
          "a"[unassigned] [0]                     "b"[unassigned] [0]                                                      

       `));
      });
    });

    describe("content with one numeric token followed by one character tokwn", () => {
      const content = `1 + a
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                            
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                  T [0] (-90)                         <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
              A. [0] ( )      "+"[unassigned] [0]     A. [0] ( )                   
                   |                                       |                       
                 T [0]                                  Y.. [0]                    
                   |                                       |                       
                V.. [0]                           "a"[unassigned] [0]              
                   |                                                               
          "1"[unassigned] [0]                                                      

       `));
      });
    });

    describe("content with one character token followed by one numeric tokwn", () => {
      const content = `a + 2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                      
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                  T [0] (-90)                         <END_OF_LINE>
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
              A. [0] ( )      "+"[unassigned] [0]     A. [0] ( )                   
                   |                                       |                       
                Y.. [0]                                  T [0]                     
                   |                                       |                       
          "a"[unassigned] [0]                           V.. [0]                    
                                                           |                       
                                                  "2"[unassigned] [0]              

       `));
      });
    });

    describe("content with two character tokens followed by one numeric tokwn", () => {
      const content = `a + b + 2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                      
                                                                                           S [0]                           
                                                                                             |                             
                                                                     ------------------------------------------------      
                                                                     |                                              |      
                                                                T [0] (-90)                                   <END_OF_LINE>
                                                                     |                                                     
                                       -------------------------------------------------------------                       
                                       |                                       |                   |                       
                                  A. [0] ( )                          "+"[unassigned] [0]     A. [0] ( )                   
                                       |                                                           |                       
                                  T [0] (-90)                                                    T [0]                     
                                       |                                                           |                       
                   -----------------------------------------                                    V.. [0]                    
                   |                   |                   |                                       |                       
              A. [0] ( )      "+"[unassigned] [0]     A. [0] ( )                          "2"[unassigned] [0]              
                   |                                       |                                                               
                Y.. [0]                                 Y.. [0]                                                            
                   |                                       |                                                               
          "a"[unassigned] [0]                     "b"[unassigned] [0]                                                      

       `));
      });
    });

    describe("content with one character token followed by two numeric tokwns", () => {
      const content = `a + 1 + 2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                
                                                                                           S [0]                           
                                                                                             |                             
                                                                     ------------------------------------------------      
                                                                     |                                              |      
                                                                T [0] (-90)                                   <END_OF_LINE>
                                                                     |                                                     
                                       -------------------------------------------------------------                       
                                       |                                       |                   |                       
                                  A. [0] ( )                          "+"[unassigned] [0]     A. [0] ( )                   
                                       |                                                           |                       
                                  T [0] (-90)                                                    T [0]                     
                                       |                                                           |                       
                   -----------------------------------------                                    V.. [0]                    
                   |                   |                   |                                       |                       
              A. [0] ( )      "+"[unassigned] [0]     A. [0] ( )                          "2"[unassigned] [0]              
                   |                                       |                                                               
                Y.. [0]                                  T [0]                                                             
                   |                                       |                                                               
          "a"[unassigned] [0]                           V.. [0]                                                            
                                                           |                                                               
                                                  "1"[unassigned] [0]                                                      

       `));
      });
    });

    describe("content with one character token followed by one numeric tokwn and one character token", () => {
      const content = `a + 1 + b
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                
                                                                                           S [0]                           
                                                                                             |                             
                                                                     ------------------------------------------------      
                                                                     |                                              |      
                                                                T [0] (-90)                                   <END_OF_LINE>
                                                                     |                                                     
                                       -------------------------------------------------------------                       
                                       |                                       |                   |                       
                                  A. [0] ( )                          "+"[unassigned] [0]     A. [0] ( )                   
                                       |                                                           |                       
                                  T [0] (-90)                                                   Y.. [0]                    
                                       |                                                           |                       
                   -----------------------------------------                              "b"[unassigned] [0]              
                   |                   |                   |                                                               
              A. [0] ( )      "+"[unassigned] [0]     A. [0] ( )                                                           
                   |                                       |                                                               
                Y.. [0]                                  T [0]                                                             
                   |                                       |                                                               
          "a"[unassigned] [0]                           V.. [0]                                                            
                                                           |                                                               
                                                  "1"[unassigned] [0]                                                      

       `));
      });
    });
  });

  describe("a cycle of length two with right recursion, an incidental rule, a cut, precedence and a trivial intermaediate rule", () => {
    let bnf = `
  
      S   ::= ( T ... <END_OF_LINE> ) ;
        
      T   ::= "¬"<NO_WHITESPACE>A (10)

            |  A "∧" \` A (-9)

            |  V

            ;

      A ::= T ( ) ;

      V ::= . ;

    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                                                                                  
        S  ::= ( T ... <END_OF_LINE> ) ;
        
        T  ::= _T ;
        
        A  ::= T ( ) ;
        
        V  ::= . ;
        
        T_ ::= "¬" <NO_WHITESPACE> _A (10)
            
             | _V
        
             ;
        
        _T ::= T_ A~? ;
        
        A~ ::= ~T ( ) ;
        
        ~T ::= "∧" \` _A (-9) ;
        
        _A ::= _T ( ) ;
        
        _V ::= . ;
                      
     `));
    });

    describe("double negation and conjunction", () => {
      const content = `¬¬P ∧ Q
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                  
                                                                                                                     S [0]                                 
                                                                                                                       |                                   
                                                                                         ------------------------------------------------------------      
                                                                                         |                                                          |      
                                                                                    T [0] (-9)                                                <END_OF_LINE>
                                                                                         |                                                                 
                                              --------------------------------------------------------------------------------------                       
                                              |                                                                |                   |                       
                                          A [0] ( )                                                   "∧"[unassigned] [0]      A [0] ( )                   
                                              |                                                                                    |                       
                                         T [0] (10)                                                                              T [0]                     
                                              |                                                                                    |                       
                   -------------------------------------------------------                                                       V [0]                     
                   |                 |                                   |                                                         |                       
          "¬"[unassigned] [0] <NO_WHITESPACE>                        A [0] ( )                                            "Q"[unassigned] [0]              
                                                                         |                                                                                 
                                                                    T [0] (10)                                                                             
                                                                         |                                                                                 
                                                       -------------------------------------                                                               
                                                       |                 |                 |                                                               
                                              "¬"[unassigned] [0] <NO_WHITESPACE>      A [0] ( )                                                           
                                                                                           |                                                               
                                                                                         T [0]                                                             
                                                                                           |                                                               
                                                                                         V [0]                                                             
                                                                                           |                                                               
                                                                                  "P"[unassigned] [0]                                                      

       `));
      });
    });
  });

  describe("two cycles of length two with right recursion", () => {
    let bnf = `
  
      S  ::= ( ( T | R ) ... <END_OF_LINE> ) ;
      
      R  ::=  A "x" \` A
      
           |  M "y" \` M 
           
           ;
      
      A  ::=  T ( ) 
      
           |  Y ( )
      
           ;
      
      M  ::=  R ( ) ;
      
      Y  ::=  "<" ">" ;
      
      T  ::=  A "^" \` A  
      
           |  .
           
           ;
    
    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                                                                  
        S   ::= ( ( T | R ) ... <END_OF_LINE> ) ;
        
        R   ::= _R ;
        
        A   ::= T ( )
            
              | Y ( )
        
              ;
        
        M   ::= R ( ) ;
        
        Y   ::= "<" ">" ;
        
        T   ::= _T ;
        
        T_  ::= . ;
        
        _T  ::= T_ A~? 
        
              | _A_ A~ 
              
              ;
        
        _A_ ::= _Y ( ) ;
        
        A~  ::= ~T ( ) ;
        
        ~T  ::= "^" \` _A ;
        
        R_  ::= _A "x" \` _A ;
        
        _R  ::= R_ M~? ;
        
        M~  ::= ~R ( ) ;
        
        ~R  ::= "y" \` _M ;
        
        _A  ::= _T ( )
            
              | _Y ( )
        
              ;
        
        _Y  ::= "<" ">" ;
        
        _M  ::= _R ( ) ;
        
     `));
    });

    describe("content with several tokens", () => {
      const content = ` <> x <>
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                              
                                                                                      S [0]                                
                                                                                        |                                  
                                                           ----------------------------------------------------------      
                                                           |                                                        |      
                                                         R [0]                                                <END_OF_LINE>
                                                           |                                                               
                             -------------------------------------------------------------                                 
                             |                             |                             |                                 
                         A [0] ( )                "x"[unassigned] [0]                A [0] ( )                             
                             |                                                           |                                 
                           Y [0]                                                       Y [0]                               
                             |                                                           |                                 
                   ---------------------                                       ---------------------                       
                   |                   |                                       |                   |                       
          "<"[unassigned] [0] ">"[unassigned] [0]                     "<"[unassigned] [0] ">"[unassigned] [0]              
                                          
       `));
      });
    });
  });

  describe("one cycle of length two with single indirect repetition, a cut and precedence", () => {
    let bnf = `

      S   ::= ( T ... <END_OF_LINE> ) ;
  
      T.  ::=  C (-1)
  
            |  /[a-z0-9]/
  
            ;
  
      C.. ::= T ( "=" | "!" ) \` T ( ) ;

    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                        
        S    ::= ( T ... <END_OF_LINE> ) ;
        
        T    ::= _T ;
        
        C..  ::= T ( "=" | "!" ) \` T ( ) ;
        
        T_.  ::= /[a-z0-9]/ ;
        
        _T.  ::= T_ ~T~? ;
        
        ~T~. ::= ~C (-1) ;
        
        ~C.. ::= ( "=" | "!" ) \` _T ( ) ;
        
        _C.. ::= _T ( "=" | "!" ) \` _T ( ) ;

     `));
    });

    describe("content with one token", () => {
      const content = `1
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
          
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "1"[unassigned] [0]              

       `));
      });
    });

    describe("content with three tokens", () => {
      const content = `1 = 2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                  
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                  T. [0] (-1)                         <END_OF_LINE>
                                       |                                           
                                  C.. [0] ( )                                      
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
                T. [0]        "="[unassigned] [0]       T. [0]                     
                   |                                       |                       
          "1"[unassigned] [0]                     "2"[unassigned] [0]              
          
       `));
      });
    });

    describe("content with five tokens", () => {
      const content = `1 = 2 = 3
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                                                    
                                                                                           S [0]                           
                                                                                             |                             
                                                                     ------------------------------------------------      
                                                                     |                                              |      
                                                                T. [0] (-1)                                   <END_OF_LINE>
                                                                     |                                                     
                                                                C.. [0] ( )                                                
                                                                     |                                                     
                                       -------------------------------------------------------------                       
                                       |                                       |                   |                       
                                  T. [0] (-1)                         "="[unassigned] [0]       T. [0]                     
                                       |                                                           |                       
                                  C.. [0] ( )                                             "3"[unassigned] [0]              
                                       |                                                                                   
                   -----------------------------------------                                                               
                   |                   |                   |                                                               
                T. [0]        "="[unassigned] [0]       T. [0]                                                             
                   |                                       |                                                               
          "1"[unassigned] [0]                     "2"[unassigned] [0]                                                      
             
       `));
      });
    });
  });

  describe("two cycles of length two with double indirect repetition, incidental rules, a cut and precedence", () => {
    let bnf = `

      S   ::= ( T ... <END_OF_LINE> ) ;
  
      T.  ::=  C (-1)
  
            |  L (-2)
  
            |  /[a-z0-9]/
  
            ;
  
      C.. ::= T ( "=" | "!" ) \` T ( );
  
      L.. ::= T ( "|" | "&" ) \` T ( ) ; 

    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                
        S    ::= ( T ... <END_OF_LINE> ) ;
        
        T    ::= _T ;
        
        C..  ::= T ( "=" | "!" ) \` T ( ) ;
        
        L..  ::= T ( "|" | "&" ) \` T ( ) ;
        
        T_.  ::= /[a-z0-9]/ ;
        
        _T.  ::= T_ ~T~? ;
        
        ~T~. ::= ~C (-1)
            
               | ~L (-2)
        
               ;
        
        ~C.. ::= ( "=" | "!" ) \` _T ( ) ;
        
        ~L.. ::= ( "|" | "&" ) \` _T ( ) ;
        
        _C.. ::= _T ( "=" | "!" ) \` _T ( ) ;
        
        _L.. ::= _T ( "|" | "&" ) \` _T ( ) ;
                
     `));
    });

    describe("content with one token", () => {
      const content = `1
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
          
                          S [0]            
                            |              
                   ------------------      
                   |                |      
                T. [0]        <END_OF_LINE>
                   |                       
          "1"[unassigned] [0]              

       `));
      });
    });

    describe("content with three tokens", () => {
      const content = `1 | 2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                              
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                  T. [0] (-2)                         <END_OF_LINE>
                                       |                                           
                                  L.. [0] ( )                                      
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
                T. [0]        "|"[unassigned] [0]       T. [0]                     
                   |                                       |                       
          "1"[unassigned] [0]                     "2"[unassigned] [0]              

       `));
      });
    });

    describe("content with five tokens", () => {
      const content = `1 | 2 = 3
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                  
                                                                                           S [0]                           
                                                                                             |                             
                                                                     ------------------------------------------------      
                                                                     |                                              |      
                                                                T. [0] (-1)                                   <END_OF_LINE>
                                                                     |                                                     
                                                                L.. [0] ( )                                                
                                                                     |                                                     
                                       -------------------------------------------------------------                       
                                       |                                       |                   |                       
                                  T. [0] (-2)                         "="[unassigned] [0]       T. [0]                     
                                       |                                                           |                       
                                  C.. [0] ( )                                             "3"[unassigned] [0]              
                                       |                                                                                   
                   -----------------------------------------                                                               
                   |                   |                   |                                                               
                T. [0]        "|"[unassigned] [0]       T. [0]                                                             
                   |                                       |                                                               
          "1"[unassigned] [0]                     "2"[unassigned] [0]                                                      

       `));
      });
    });

    describe("content with seven tokens", () => {
      const content = `1 | 2 = 3 | 4
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                            
                                                                                                                    S [0]                                          
                                                                                                                      |                                            
                                                                               ------------------------------------------------------------------------------      
                                                                               |                                                                            |      
                                                                          T. [0] (-1)                                                                 <END_OF_LINE>
                                                                               |                                                                                   
                                                                          L.. [0] ( )                                                                              
                                                                               |                                                                                   
                                       ---------------------------------------------------------------------------------                                           
                                       |                                       |                                       |                                           
                                  T. [0] (-2)                         "="[unassigned] [0]                         T. [0] (-2)                                      
                                       |                                                                               |                                           
                                  L.. [0] ( )                                                                     C.. [0] ( )                                      
                                       |                                                                               |                                           
                   -----------------------------------------                                       -----------------------------------------                       
                   |                   |                   |                                       |                   |                   |                       
                T. [0]        "|"[unassigned] [0]       T. [0]                                  T. [0]        "|"[unassigned] [0]       T. [0]                     
                   |                                       |                                       |                                       |                       
          "1"[unassigned] [0]                     "2"[unassigned] [0]                     "3"[unassigned] [0]                     "4"[unassigned] [0]              

       `));
      });
    });
  });

  describe("two cycles of length two with double indirect repetition, a cut, precedence and non-left recursive implicit rules", () => {
    let bnf = `

      S   ::= ( T ... <END_OF_LINE> ) ;
  
      T.  ::=  B
        
            |  N (3)
        
            |  C (-2)
        
            |  L (-1)
        
            |  /[a-z0-9]/
        
            ;
                  
      B.. ::= "(" (T) ")" ;
  
      C.. ::= T ( "=" | "!" ) \` T ( ) ;
  
      N.. ::= "!"<NO_WHITESPACE>T ( ) ;
        
      L.. ::= T ( "&" | "|" ) \` T ( ) ;

    `;

    let node,
        rules,
        tokens;

    before(() => {
      rules = rulesFromBNF(bnf);

      rules = eliminateLeftRecursion(rules);  ///

      const rewrittenBNF = rewrittenBNFFromRules(rules);

      bnf = rewrittenBNF;  ///
    });

    it("is rewritten", () => {
      assert.isTrue(compareParseTreeStrings(bnf, `
                                                        
        S    ::= ( T ... <END_OF_LINE> ) ;
        
        T    ::= _T ;
        
        B..  ::= "(" (T) ")" ;
        
        C..  ::= T ( "=" | "!" ) \` T ( ) ;
        
        N..  ::= "!" <NO_WHITESPACE> T ( ) ;
        
        L..  ::= T ( "&" | "|" ) \` T ( ) ;
        
        T_.  ::= _B
            
               | _N (3)
            
               | /[a-z0-9]/
        
               ;
        
        _T.  ::= T_ ~T~? ;
        
        ~T~. ::= ~C (-2)
            
               | ~L (-1)
        
               ;
        
        ~C.. ::= ( "=" | "!" ) \` _T ( ) ;
        
        ~L.. ::= ( "&" | "|" ) \` _T ( ) ;
        
        _B.. ::= "(" (_T) ")" ;
        
        _N.. ::= "!" <NO_WHITESPACE> _T ( ) ;
        
        _C.. ::= _T ( "=" | "!" ) \` _T ( ) ;
        
        _L.. ::= _T ( "&" | "|" ) \` _T ( ) ;
        
     `));
    });

    describe("content with brackets", () => {
      const content = `(3)
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                              
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                    T. [0]                            <END_OF_LINE>
                                       |                                           
                                    B.. [0]                                        
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
          "("[unassigned] [0]       T. [0]        ")"[unassigned] [0]              
                                       |                                           
                              "3"[unassigned] [0]                                  
                              
       `));
      });
    });

    describe("content with negation", () => {
      const content = `!3
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                    
                                                     S [0]                     
                                                       |                       
                                     ------------------------------------      
                                     |                                  |      
                                T. [0] (3)                        <END_OF_LINE>
                                     |                                         
                                N.. [0] ( )                                    
                                     |                                         
                   -------------------------------------                       
                   |                 |                 |                       
          "!"[unassigned] [0] <NO_WHITESPACE>       T. [0]                     
                                                       |                       
                                              "3"[unassigned] [0]              
                              
       `));
      });
    });

    describe("content with comparison", () => {
      const content = `x=3
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                    
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                  T. [0] (-2)                         <END_OF_LINE>
                                       |                                           
                                  C.. [0] ( )                                      
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
                T. [0]        "="[unassigned] [0]       T. [0]                     
                   |                                       |                       
          "x"[unassigned] [0]                     "3"[unassigned] [0]              
                              
       `));
      });
    });

    describe("content with conjunction", () => {
      const content = `3&2
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                              
                                                        S [0]                      
                                                          |                        
                                       --------------------------------------      
                                       |                                    |      
                                  T. [0] (-1)                         <END_OF_LINE>
                                       |                                           
                                  L.. [0] ( )                                      
                                       |                                           
                   -----------------------------------------                       
                   |                   |                   |                       
                T. [0]        "&"[unassigned] [0]       T. [0]                     
                   |                                       |                       
          "3"[unassigned] [0]                     "2"[unassigned] [0]              
                              
       `));
      });
    });

    describe("content with a bracketed comparison", () => {
      const content = `(x=3)
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                    
                                                                                      S [0]                                
                                                                                        |                                  
                                                           ----------------------------------------------------------      
                                                           |                                                        |      
                                                        T. [0]                                                <END_OF_LINE>
                                                           |                                                               
                                                        B.. [0]                                                            
                                                           |                                                               
                   ---------------------------------------------------------------------------------                       
                   |                                       |                                       |                       
          "("[unassigned] [0]                        T. [0] ((-2))                         ")"[unassigned] [0]              
                                                           |                                                               
                                                      C.. [0] ( )                                                          
                                                           |                                                               
                                       -----------------------------------------                                           
                                       |                   |                   |                                           
                                    T. [0]        "="[unassigned] [0]       T. [0]                                         
                                       |                                       |                                           
                              "x"[unassigned] [0]                     "3"[unassigned] [0]                                  
                              
       `));
      });
    });

    describe("content with comparison and negation", () => {
      const content = `x=!3
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                              
                                                                              S [0]                                    
                                                                                |                                      
                                                -----------------------------------------------------------------      
                                                |                                                               |      
                                           T. [0] (-2)                                                    <END_OF_LINE>
                                                |                                                                      
                                           C.. [0] ( )                                                                 
                                                |                                                                      
                   -----------------------------------------------------------                                         
                   |                   |                                     |                                         
                T. [0]        "="[unassigned] [0]                       T. [0] (3)                                     
                   |                                                         |                                         
          "x"[unassigned] [0]                                           N.. [0] ( )                                    
                                                                             |                                         
                                                           -------------------------------------                       
                                                           |                 |                 |                       
                                                  "!"[unassigned] [0] <NO_WHITESPACE>       T. [0]                     
                                                                                               |                       
                                                                                      "3"[unassigned] [0]              
                              
       `));
      });
    });

    describe("content with conjunction and conjunction", () => {
      const content = `3&2&1
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                  
                                                                                           S [0]                           
                                                                                             |                             
                                                                     ------------------------------------------------      
                                                                     |                                              |      
                                                                T. [0] (-1)                                   <END_OF_LINE>
                                                                     |                                                     
                                                                L.. [0] ( )                                                
                                                                     |                                                     
                                       -------------------------------------------------------------                       
                                       |                                       |                   |                       
                                  T. [0] (-1)                         "&"[unassigned] [0]       T. [0]                     
                                       |                                                           |                       
                                  L.. [0] ( )                                             "1"[unassigned] [0]              
                                       |                                                                                   
                   -----------------------------------------                                                               
                   |                   |                   |                                                               
                T. [0]        "&"[unassigned] [0]       T. [0]                                                             
                   |                                       |                                                               
          "3"[unassigned] [0]                     "2"[unassigned] [0]                                                      
                              
       `));
      });
    });

    describe("content with conjunction and disjunction", () => {
      const content = `3&2!1
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                        
                                                                                 S [0]                                     
                                                                                   |                                       
                                                 --------------------------------------------------------------------      
                                                 |                                                                  |      
                                            T. [0] (-1)                                                       <END_OF_LINE>
                                                 |                                                                         
                                            L.. [0] ( )                                                                    
                                                 |                                                                         
                   -------------------------------------------------------------                                           
                   |                   |                                       |                                           
                T. [0]        "&"[unassigned] [0]                         T. [0] (-2)                                      
                   |                                                           |                                           
          "3"[unassigned] [0]                                             C.. [0] ( )                                      
                                                                               |                                           
                                                           -----------------------------------------                       
                                                           |                   |                   |                       
                                                        T. [0]        "!"[unassigned] [0]       T. [0]                     
                                                           |                                       |                       
                                                  "2"[unassigned] [0]                     "1"[unassigned] [0]              
                              
       `));
      });
    });

    describe("content with disjunction and conjunction", () => {
      const content = `3!2&1
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                        
                                                                                           S [0]                           
                                                                                             |                             
                                                                     ------------------------------------------------      
                                                                     |                                              |      
                                                                T. [0] (-1)                                   <END_OF_LINE>
                                                                     |                                                     
                                                                C.. [0] ( )                                                
                                                                     |                                                     
                                       -------------------------------------------------------------                       
                                       |                                       |                   |                       
                                  T. [0] (-2)                         "&"[unassigned] [0]       T. [0]                     
                                       |                                                           |                       
                                  L.. [0] ( )                                             "1"[unassigned] [0]              
                                       |                                                                                   
                   -----------------------------------------                                                               
                   |                   |                   |                                                               
                T. [0]        "!"[unassigned] [0]       T. [0]                                                             
                   |                                       |                                                               
          "3"[unassigned] [0]                     "2"[unassigned] [0]                                                      
                              
       `));
      });
    });

    describe("content with disjunction and bracketsd comparison", () => {
      const content = `3!(2=1)
`;

      before(() => {
        tokens = tokensFromEntriesAndContent(BasicLexer, entries, content);

        node = nodeFromRulesAndTokens(BasicParser, rules, tokens);
      });

      it("results in the requisite parse tree" , () => {
        assert.isTrue(checkParentNodes(node));

        assert.isTrue(checkDescendentNodes(node));

        const parseTreeString = parseTreeStringFromNodeAndTokens(node, tokens);

        assert.isTrue(compareParseTreeStrings(parseTreeString, `
                                                                                                                      
                                                                                                          S [0]                                                    
                                                                                                            |                                                      
                                                           --------------------------------------------------------------------------------------------------      
                                                           |                                                                                                |      
                                                      T. [0] (-2)                                                                                     <END_OF_LINE>
                                                           |                                                                                                       
                                                      C.. [0] ( )                                                                                                  
                                                           |                                                                                                       
                   ---------------------------------------------------------------------------------                                                               
                   |                   |                                                           |                                                               
                T. [0]        "!"[unassigned] [0]                                               T. [0]                                                             
                   |                                                                               |                                                               
          "3"[unassigned] [0]                                                                   B.. [0]                                                            
                                                                                                   |                                                               
                                                           ---------------------------------------------------------------------------------                       
                                                           |                                       |                                       |                       
                                                  "("[unassigned] [0]                       T. [0] ((-2))                         ")"[unassigned] [0]              
                                                                                                   |                                                               
                                                                                              C.. [0] ( )                                                          
                                                                                                   |                                                               
                                                                               -----------------------------------------                                           
                                                                               |                   |                   |                                           
                                                                            T. [0]        "="[unassigned] [0]       T. [0]                                         
                                                                               |                                       |                                           
                                                                      "2"[unassigned] [0]                     "1"[unassigned] [0]                                  
                              
       `));
      });
    });
  });
});
