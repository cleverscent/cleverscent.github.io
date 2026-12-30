#set page(paper: "a4", margin: 24mm)
#set text(size: 11pt, fill: rgb("#211E1D"))
#set par(leading: 0.8em)
#let accent = rgb("#84243D")
#show link: set text(fill: accent)
#let profile = cv.profile
#text(size: 30pt, profile.name)
#v(1mm)
#profile.role at #link(profile.lab)[#profile.affiliation]
#v(1mm)
#link("mailto:" + profile.email)[#profile.email] · #link(profile.scholar)[Google Scholar] · #link(profile.github)[GitHub]
#v(10mm)
= Research
#profile.bio
#v(8mm)
= Publications
#for p in cv.papers [
  #v(3mm)
  #text(fill: accent, weight: "bold")[#p.venue #p.year]
  #linebreak()
  #strong(p.title)
  #linebreak()
  #p.authors.enumerate().map(((i, name)) => name + if i < p.at("equal", default:0) {"*"} else {""}).join(", ")
  #linebreak()
  #link(p.links.Paper)[Paper] · #link(p.links.Project)[Project]
  #if p.at("equal", default: 0) > 0 [
    #linebreak()
    #text(size: 9pt)[\* #p.at("equalNote", default: "equal contribution")]
  ]
]
