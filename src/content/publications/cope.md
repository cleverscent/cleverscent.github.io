---
title: Personalized LLM Decoding via Contrasting Personal Preference
short: CoPe
authors: [Hyungjune Bu, Chanjoo Jung, Minjae Kang, Jaehyung Kim]
equal: 2
venue: EMNLP
year: 2025
links:
  Paper: https://aclanthology.org/2025.emnlp-main.1723.pdf
  Project: https://naughtymaltiz16.github.io/cope_project_page/
  Code: https://github.com/cleverscent/CoPe
  ACL Anthology: https://aclanthology.org/2025.emnlp-main.1723/
  BibTeX: /cope.bib
---
How can a language model adapt to an individual reader’s preferences? At each decoding step, CoPe compares a model tuned on one person’s examples with the original model. It favors tokens that the personalized model rates more highly relative to the original, without needing a separate reward model.
