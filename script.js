const components = new Map();

const scopes = [];
let parent = document.createElement("div");
parent.id = "root";

let externHTML = "";

function extern(html) {
    externHTML += html + "\n";
}

function getVar(name) {
    for(const scope of scopes) {
        if(name in scope) {
            return scope[name];
        }
    }
}

function setVar(name, value) {
    for(const scope of scopes) {
        if(name in scope) {
            scope[name] = value;
            return;
        }
    }

    scopes[scopes.length-1][name] = value;
}

function getRootElement() {
    let root = document.querySelector("#_root");

    if(!root) {
        root = document.createElement("div");
        root.id = "_root";
        document.body.append(root);
    }

    return root;
}

function processLet(el) {
    const name = el.getAttribute("name");
    const value = el.getAttribute("value");
    setVar(name, evaluate(value));
}

function insertPrintExprs(elHTML) {
    let html = "";
    let state = "searching";
    let currentExpr = "";
    let i = 0;

    while(i < elHTML.length) {
        if(state === "searching") {
            if(i < elHTML.length - 1 && elHTML[i] === "#" && elHTML[i+1] === "{") {
                state = "collecting";
                i++
            } else {
                html += elHTML[i];
            }
        } else if(state === "collecting") {
            if(elHTML[i] === "}") {
                html += evaluate(currentExpr).toString();
                currentExpr = "";
                state = "searching";
            } else {
                currentExpr += elHTML[i];
            }

        }

        i++;
    }

    return html;
}

function processPrintElement(el) {
    const newParent = el.cloneNode();

    for (let attr of newParent.attributes) {
        attr.value = insertPrintExprs(attr.value);
    }

    newParent.innerHTML = "";

    parent.appendChild(newParent);

    const oldParent = parent;

    parent = newParent;
    processScope(el);
    parent = oldParent;
}

function processPrintText(el) {
    const newText = el.cloneNode();
    newText.nodeValue = insertPrintExprs(newText.nodeValue);
    parent.appendChild(newText.cloneNode());
}

function processPrint(el) {
    switch(el.nodeType) {
        case Node.ELEMENT_NODE:
            processPrintElement(el);
            break;
        case Node.TEXT_NODE:
            processPrintText(el);
            break;
    }
}

function processForEach(el) {
    const name = el.getAttribute("each");
    const arr = evaluate(el.getAttribute("in"));

    scopes.push({});

    for(const item of arr) {
        setVar(name, item);
        processScope(el);
    }

    scopes.pop();
}

function processFor(el) {
    if(el.hasAttribute("each")) {
        processForEach(el);
        return;
    }

    const name = el.getAttribute("let");
    const from = evaluate(el.getAttribute("from"));
    const to = evaluate(el.getAttribute("to"));

    scopes.push({});

    for(let i = from; i < to; i++) {
        setVar(name, i);
        processScope(el);
    }

    scopes.pop();
}

function processWhile(el) {
    const condition = el.getAttribute("condition");

    while(evaluate(condition)) {
        processScope(el);
    }
}

function processIf(el) {
    const condition = el.getAttribute("condition");

    if(evaluate(condition)) {
        processScope(el);
    }
}

function processComponent(el) {
    const name = el.getAttribute("name");
    components.set(name, el);
}

function evaluate(expr) {
    const scope = Object.assign({}, ...scopes);

    const keys = Object.keys(scope);
    const values = Object.values(scope);

    const func = new Function(...keys, `return ${expr};`);

    return func(...values);
}

function processScope(el) {
    const children = el.childNodes;
    scopes.push({});

    for(const child of [...children]) {
        switch(child.tagName) {
            case "LET": 
                processLet(child);
                break;
            case "IF":
                processIf(child);
                break;
            case "WHILE":
                processWhile(child);
                break;
            case "FOR":
                processFor(child);
                break;
            case "COMPONENT":
                processComponent(child);
                break;
            default:
                if(
                    child.nodeType == Node.ELEMENT_NODE && 
                    components.has(child.tagName.toLowerCase())
                ) {
                    scopes.push({});

                    for (const attr of child.attributes) {
                        setVar(attr.name, evaluate(attr.value));
                    }

                    processScope(components.get(child.tagName.toLowerCase()))

                    scopes.pop();
                } else {
                    processPrint(child);
                }
                break;
        }
    }

    scopes.pop();
}

window.addEventListener("load", async () => {
    document.body.innerHTML = externHTML + document.body.innerHTML;
    processScope(document.body);
    document.body.innerHTML = '';
    document.body.appendChild(parent);
});
