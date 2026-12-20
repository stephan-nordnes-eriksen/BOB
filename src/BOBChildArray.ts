import BOB, { type Options } from "./BOB";

export default class BOBChildArray {
	dataset: ArrayLike<unknown>;
	// Only cleared while printing, so the chain methods below can rely on it.
	parent: BOB | null;
	bobs: Array<BOB | BOBChildArray> = [];

	constructor(dataset: ArrayLike<unknown>, parent: BOB) {
		this.dataset = dataset;
		this.parent = parent;
	}

	//No point in doing this on parent. Does not make sense to do ".do(data).id(BOB.data)"
	content(content: unknown): this {
		return this.co(content);
	}
	co(content: unknown): this {
		for (let i = 0; i < this.dataset.length; i++) {
			BOB._data = this.dataset[i];
			if (this.bobs[i]) this.bobs[i].co(content);
		}
		return this;
	}

	style(style: unknown): this {
		return this.st(style);
	}
	st(style: unknown): this {
		for (let i = 0; i < this.dataset.length; i++) {
			BOB._data = this.dataset[i];
			if (this.bobs[i]) this.bobs[i].st(style);
		}
		return this;
	}

	class(object_class: unknown): this {
		return this.cl(object_class);
	}
	cl(object_class: unknown): this {
		for (let i = 0; i < this.dataset.length; i++) {
			BOB._data = this.dataset[i];
			if (this.bobs[i]) this.bobs[i].cl(object_class);
		}
		return this;
	}

	id(object_id: unknown): this {
		for (let i = 0; i < this.dataset.length; i++) {
			BOB._data = this.dataset[i];
			if (this.bobs[i]) this.bobs[i].id(object_id);
		}
		return this;
	}

	insert(data: string | BOB, options?: Options): this {
		return this.i(data, options);
	}
	i(data: string | BOB, options?: Options): this {
		for (let i = 0; i < this.dataset.length; i++) {
			BOB._data = this.dataset[i];
			if (this.bobs[i]) {
				this.bobs[i] = this.bobs[i].insert(data, options);
			} else {
				this.bobs.push(this.parent!.insert(data, options));
			}
		}
		return this;
	}

	append(data: string | BOB, options?: Options): this {
		return this.a(data, options);
	}
	a(data: string | BOB, options?: Options): this {
		for (let i = 0; i < this.dataset.length; i++) {
			BOB._data = this.dataset[i];
			if (this.bobs[i]) {
				this.bobs[i] = this.bobs[i].a(data, options);
			} else {
				this.bobs.push(this.parent!.a(data, options));
			}
		}
		return this;
	}

	prepend(data: string | BOB, options?: Options): this {
		return this.p(data, options);
	}
	p(data: string | BOB, options?: Options): this {
		for (let i = 0; i < this.dataset.length; i++) {
			BOB._data = this.dataset[i];
			if (this.bobs[i]) {
				this.bobs[i] = this.bobs[i].p(data, options);
			} else {
				this.bobs.push(this.parent!.p(data, options));
			}
		}
		return this;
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
		if (this.parent) {
			return this.parent.s(pretty);
		}
		let html_string = "";
		for (const bob of this.bobs) {
			bob.parent = null;
			html_string += bob.s(pretty);
		}
		return html_string;
	}

	//TODO: do(data).do(data2) does not behave correctly
	do(data: ArrayLike<unknown>): this {
		return this.d(data);
	}
	d(data: ArrayLike<unknown>): this {
		// The CoffeeScript loop read an undeclared `i` (a ReferenceError once bobs was non-empty); `i` is now the index of bobs.
		for (let i = 0; i < this.bobs.length; i++) {
			BOB._data = this.dataset[i];
			if (this.bobs[i]) {
				this.bobs[i] = this.bobs[i].d(data);
			} else {
				this.bobs.push(this.parent!.d(data));
			}
		}
		return this;
	}

	up(): BOB | BOBChildArray {
		return this.u();
	}
	u(): BOB | BOBChildArray {
		if (!this.bobs[0]) {
			BOB._data = null;
			return this.parent!;
		}

		for (let i = 0; i < this.bobs.length; i++) {
			this.bobs[i] = this.bobs[i].u();
		}

		if (this.bobs[0] === this.parent) {
			BOB._data = null;
			return this.parent;
		}
		return this;
	}
}
