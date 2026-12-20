// BOB

// build or bail
import BOBChildArray from "./BOBChildArray";

export type Options = Record<string, unknown>;

const VOID_ELEMENTS = [
	"area",
	"base",
	"br",
	"col",
	"embed",
	"hr",
	"img",
	"input",
	"keygen",
	"link",
	"menuitem",
	"meta",
	"param",
	"source",
	"track",
	"wbr",
	"basefont",
	"bgsound",
	"frame",
	"isindex",
];

// Attribute values are escaped; text content is not (see README "Escaping").
function escapeAttr(value: unknown): string {
	return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export default class BOB {
	static _data: unknown = null;

	static find(selector: string): void {
		//TODO: this selects an existing element, and append/prepend/inserts into that
	}
	static data(): unknown {
		return BOB._data;
	}
	static d(): unknown {
		return BOB._data;
	}
	static get_or_create_bob(data: string | BOB, options: Options | undefined, parent: BOB | null): BOB {
		return data instanceof BOB ? data : new BOB(data, options, parent);
	}

	static toVariable(data: unknown): unknown {
		return typeof data === "function" ? data() : data;
	}

	// declare: no initializers, so the early return below leaves them unset like 0.1.1 did.
	declare parent: BOB | null;
	declare options: Options;
	declare preBob: BOB | null;
	declare innerBob: BOB | null;
	declare postBob: BOB | null;
	declare type: string;
	declare object_class: unknown;
	declare object_id: unknown;
	declare object_content: unknown;
	declare object_style: unknown;

	constructor(
		selector: string,
		options?: Options,
		parent: BOB | null = null,
		preBob: BOB | null = null,
		contentBob: BOB | null = null,
		postBob: BOB | null = null,
	) {
		if (selector.indexOf(" ") > -1) {
			console.error("Invalid BOB selector. \"" + selector + "\" contains \" \"(space). Only allowed is \"tag\", \"tag.class\", or \"tag#id\".");
			return;
		}

		this.parent = parent;

		//Flatting so BOB.data gets parsed out to the correct thing.
		this.options = {};
		if (options) {
			for (const key in options) {
				this.options[key] = BOB.toVariable(options[key]);
			}
		}

		this.preBob = preBob;
		this.innerBob = contentBob;
		this.postBob = postBob;

		this.type = selector;
		this.object_class = null;
		this.object_id = null;
		this.object_content = "";
		this.object_style = null;

		if (selector.indexOf(".") > -1) {
			[this.type, this.object_class] = selector.split(".");
		} else if (selector.indexOf("#") > -1) {
			[this.type, this.object_id] = selector.split("#");
		}
	}

	content(content: unknown): this {
		return this.co(content);
	}
	co(content: unknown): this {
		const child = this.i("");
		child.object_content = BOB.toVariable(content);
		return this;
	}

	style(style: unknown): this {
		return this.st(style);
	}
	st(style: unknown): this {
		this.object_style = BOB.toVariable(style);
		return this;
	}

	class(object_class: unknown): this {
		return this.cl(object_class);
	}
	cl(object_class: unknown): this {
		this.object_class = BOB.toVariable(object_class);
		return this;
	}

	id(object_id: unknown): this {
		this.object_id = BOB.toVariable(object_id);
		return this;
	}

	insert(data: string | BOB, options?: Options): BOB {
		return this.i(data, options);
	}
	i(data: string | BOB, options?: Options): BOB {
		const child_bob = BOB.get_or_create_bob(data, options, this);

		if (this.innerBob) {
			this.innerBob.a(child_bob);
		} else {
			this.innerBob = child_bob;
		}

		return child_bob;
	}

	append(data: string | BOB, options?: Options): BOB {
		return this.a(data, options);
	}
	a(data: string | BOB, options?: Options): BOB {
		const new_bob = BOB.get_or_create_bob(data, options, this.parent || this);
		if (this.postBob) {
			return this.postBob.a(new_bob);
		}
		this.postBob = new_bob;
		return new_bob;
	}

	prepend(data: string | BOB, options?: Options): BOB {
		return this.p(data, options);
	}
	p(data: string | BOB, options?: Options): BOB {
		const new_bob = BOB.get_or_create_bob(data, options, this.parent || this);
		if (this.preBob) {
			return this.preBob.p(new_bob);
		}
		this.preBob = new_bob;
		return new_bob;
	}

	do(dataset: ArrayLike<unknown>): BOBChildArray {
		return this.d(dataset);
	}
	d(dataset: ArrayLike<unknown>): BOBChildArray {
		return new BOBChildArray(dataset, this);
	}

	// The root returns null; typed as BOB so chains stay fluent.
	up(): BOB {
		return this.u();
	}
	u(): BOB {
		return this.parent as BOB;
	}
	prettyPrint(): string {
		return this.pp();
	}
	pp(): string {
		return this.s(true);
	}
	toString(): string {
		return this.s();
	}
	s(pretty = false): string {
		//this makes the toString bubble to the top if it is cast on a sub-element
		if (this.parent) {
			return this.parent.s(pretty);
		}

		//kill parents so they will print out.
		if (this.innerBob) this.innerBob.parent = null;
		if (this.preBob) this.preBob.parent = null;
		if (this.postBob) this.postBob.parent = null;

		let content_b = this.innerBob ? this.innerBob.s(pretty) : "";
		let prepend = this.preBob ? this.preBob.s(pretty) : "";
		let append = this.postBob ? this.postBob.s(pretty) : "";
		let printself = "";
		//TODO: Make special case for img (or those without content?) and no-type tag, which is pure text content.

		if (this.type !== "") {
			printself += "<" + this.type + " ";
			for (const key in this.options) {
				if (!((key === "style" && this.object_style) || (key === "id" && this.object_id) || (key === "class" && this.object_class))) {
					printself += key + "=\"" + escapeAttr(this.options[key]) + "\" ";
				}
			}

			if (this.object_class) printself += "class=\"" + escapeAttr(this.object_class) + "\" ";
			if (this.object_id) printself += "id=\"" + escapeAttr(this.object_id) + "\" ";
			if (this.object_style) printself += "style=\"" + escapeAttr(this.object_style) + "\" ";

			printself = printself.slice(0, -1);

			if (VOID_ELEMENTS.indexOf(this.type) !== -1 && content_b === "") {
				printself += " />";
			} else {
				if (pretty) {
					content_b = content_b ? "\n\t" + content_b.split("\n").join("\n\t") + "\n" : "\n";
				}
				printself += ">" + content_b + "</" + this.type + ">";
			}
		} else {
			//pure text element (no type). It should not have any innerBob as it is never exposed when we are setting object_content
			printself = "" + this.object_content;
		}

		if (pretty) {
			if (prepend) {
				prepend = prepend + "\n\t";
				printself = printself.split("\n").join("\n\t");
			}
			if (append) {
				append = "\n" + append;
			}
		}

		return prepend + printself + append;
	}
}
