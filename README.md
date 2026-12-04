# DDIA illustrated notes

Chapter-by-chapter study notes on *Designing Data-Intensive Applications* (Martin Kleppmann, O'Reilly 2017). Each chapter is one self-contained HTML page. Points link back to the book's page numbers, and the diagrams are inline SVG.

Built with the `youtube-illustrated-notes` skill from [ekas-7/estack](https://github.com/ekas-7/estack/tree/main/learning), adapted to cite book pages instead of video timestamps.

Live site: https://ekas-7.github.io/ddia-notes/

## Chapters

- [01 — Reliable, Scalable and Maintainable Applications](chapter-01-reliable-scalable-maintainable.html)
- [02 — Data Models and Query Languages](chapter-02-data-models.html)
- [03 — Storage and Retrieval](chapter-03-storage-retrieval.html)
- [04 — Encoding and Evolution](chapter-04-encoding-evolution.html)
- [05 — Replication](chapter-05-replication.html)
- [06 — Partitioning](chapter-06-partitioning.html)
- [07 — Transactions](chapter-07-transactions.html)
- [08 — The Trouble with Distributed Systems](chapter-08-distributed-trouble.html)
- [09 — Consistency and Consensus](chapter-09-consistency-consensus.html)
- [10 — Batch Processing](chapter-10-batch-processing.html)
- [11 — Stream Processing](chapter-11-stream-processing.html)
- [Quizzes](quizzes.html): 40+ questions per chapter, plus a mixed review

## Quizzes

Each chapter page ends with a bank of 40+ questions, with at least two per section. You can take a Quick round (10 random questions) or the Full bank, and at the end you get a list of the sections you missed. The questions live in the page itself, in `<script type="application/json" id="quiz-data">`, as `{"q", "options", "answer" (0-based), "explain", "page", "section"}` objects. `assets/quiz.js` renders them and `assets/quiz.css` styles them. `quizzes.html` fetches every chapter's quiz data to build per-chapter quizzes and the mixed review, so a new chapter only needs adding to its `CHAPTERS` list.

## Adding a chapter

1. Copy `chapter-05-replication.html` to `chapter-NN-name.html` and replace the content, including the quiz data.
2. Add a card for it in `index.html` and an entry in the `CHAPTERS` list in `quizzes.html`.
3. Push to `main`. GitHub Pages redeploys automatically.

These are personal study notes and summaries, not a substitute for the book. Don't commit the book PDF.
