// Make classList.add() as strict as browsers are. The DOM standard says it throws on an
// empty class name or one containing whitespace; happy-dom silently accepts both, which
// would hide bugs like passing "bg-primary text-white" as a single class.
// happy-dom doesn't expose DOMTokenList as a global, so reach it through an element.
const tokenList = Object.getPrototypeOf(document.createElement("div").classList) as DOMTokenList;
const add = tokenList.add;
tokenList.add = function (this: DOMTokenList, ...tokens: string[]) {
    for (const token of tokens) {
        if (token === "") throw new DOMException("The token provided must not be empty.", "SyntaxError");
        if (/\s/.test(token)) {
            throw new DOMException("The token provided contains HTML space characters.", "InvalidCharacterError");
        }
    }
    return add.apply(this, tokens);
};
