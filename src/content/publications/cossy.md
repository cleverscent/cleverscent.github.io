---
title: 'Following by Contrasting: Contrastive Self-Distillation for System-Prompt Adherence'
short: CoSSy
authors: [Hyungjune Bu, Dongseok Lee, Jaehyung Kim]
equal: 2
venue: ICLR
year: 2027
featured: true
links:
  Paper: https://openreview.net/pdf?id=rLTvq1qYn6
  OpenReview: https://openreview.net/forum?id=rLTvq1qYn6
  Project: /projects/cossy/
  Blog: /blog/cossy/
  BibTeX: /cossy.bib
---
We compare a model’s next-token predictions with and without the system prompt, holding the response prefix fixed. We amplify the difference and train the model to match that distribution. At inference time, the model uses ordinary decoding.
