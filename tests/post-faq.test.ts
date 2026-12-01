// Blog posts publish their FAQ sections as FAQPage markup (2026-12-01, for
// answer engines). The pairs are read from the post's own visible HTML.
import { test } from "node:test";
import assert from "node:assert/strict";
import { extractPostFaqs, htmlToText } from "../src/lib/post-faq";
import { allLocalBlogPosts } from "../src/lib/local-posts";

test("reads h3/answer pairs from the FAQ section only", () => {
  const html = `<h2>Intro</h2><h3>Not a FAQ</h3><p>skip</p>
<h2>FAQ</h2><h3>Can I?</h3><p>Yes, you can.</p><h3>Where&rsquo;s it built?</h3><p>In <a href="/x">Topeka</a>.</p><p>And Decatur.</p>
<h2>After</h2><h3>Also not</h3><p>skip</p>`;
  assert.deepEqual(extractPostFaqs(html), [
    { question: "Can I?", answer: "Yes, you can." },
    { question: "Where’s it built?", answer: "In Topeka . And Decatur." },
  ]);
});

test("a post with no FAQ section publishes no FAQ", () => {
  assert.deepEqual(extractPostFaqs("<h2>Hello</h2><h3>Q</h3><p>A</p>"), []);
});

test("entities decode to real characters", () => {
  assert.equal(htmlToText("Champion&rsquo;s &mdash; 16&times;76 &amp; more"), "Champion’s — 16×76 & more");
});

test("every scheduled December post has at least three clean FAQ pairs", () => {
  const dec = allLocalBlogPosts.filter((p) => p.publishAt?.startsWith("2026-12"));
  assert.ok(dec.length >= 6);
  for (const post of dec) {
    const faqs = extractPostFaqs(post.html);
    assert.ok(faqs.length >= 3, `${post.slug}: ${faqs.length} FAQ pairs`);
    for (const f of faqs) {
      assert.ok(!/[<>]|&[a-z]+;/i.test(f.question + f.answer), `${post.slug}: markup left in "${f.question}"`);
      assert.ok(!/\$\s?\d/.test(f.answer), `${post.slug}: dollar figure in an answer`);
    }
    assert.ok(post.html.includes("<strong>Short answer:</strong>"), `${post.slug}: no short-answer opening`);
  }
});
