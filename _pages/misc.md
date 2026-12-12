---
layout: archive
title: ""
permalink: /misc/
author_profile: true
redirect_from:
  - /misc
---

{% include base_path %}

<section class="conference-dashboard" id="conference-ddls" aria-labelledby="conference-ddls-title">
  <div class="ddl-heading">
    <div><p class="page-kicker">RESEARCH CALENDAR</p><h1 id="conference-ddls-title">Conference DDLs</h1></div>
    <a class="ddl-source-link" href="https://ccfddl.com/">CCFDDL ↗</a>
  </div>
  <p class="ddl-intro">A focused calendar for databases, data mining, search, recommendation, the Web and AI.</p>
  <div class="ddl-toolbar">
    <div class="ddl-topics" role="group" aria-label="Research area">
      <button type="button" data-topic="all" aria-pressed="true">All areas</button>
      <button type="button" data-topic="data" aria-pressed="false">Data &amp; mining</button>
      <button type="button" data-topic="search" aria-pressed="false">Search &amp; Web</button>
      <button type="button" data-topic="ai" aria-pressed="false">AI &amp; multimedia</button>
    </div>
    <label class="ddl-view-label">Show <select id="ddl-view"><option value="upcoming">Upcoming deadlines</option><option value="all">All tracked conferences</option></select></label>
  </div>
  <div class="ddl-summary"><p id="ddl-results" role="status" aria-live="polite">Loading conference deadlines…</p><span><i class="fa fa-clock" aria-hidden="true"></i> Hong Kong · UTC+8</span></div>
  <div class="ddl-grid" id="ddl-cards"></div>
  <p class="ddl-data-status" id="ddl-data-status" role="status">Loading the latest published dates from CCFDDL.</p>
  <p class="ddl-attribution">Community data by <a href="https://github.com/ccfddl/ccf-deadlines">CCFDDL</a> · <a href="{{ base_path }}/assets/data/ccfddl-LICENSE.txt">MIT license</a></p>
  <details class="ddl-scope"><summary>{{ site.data.conference_deadlines.conferences.size }} tracked venues · scope &amp; timing notes</summary><p>SIGMOD, VLDB, ICDE, DASFAA, PODS, KDD, ICDM, SIGIR, ACM RecSys, WWW, WSDM, CIKM, AAAI, IJCAI, ICML, ICLR, NeurIPS and ACM Multimedia. The selection focuses on CCF A or CORE A* venues, plus DASFAA, WSDM, CIKM and ACM RecSys.</p><p>Dates are shown in Hong Kong time; hover over a date for its original time zone. Abstract registration may close before paper submission. Rankings describe the conference series, not every track. Unpublished dates are never estimated; select “All tracked conferences” to view them. Community data can change: confirm the official CFP before submitting.</p></details>
  <noscript><p>JavaScript is needed for the live calendar. <a href="https://ccfddl.com/">Browse conference dates on CCFDDL ↗</a>.</p></noscript>
</section>

<h2 class="resources-heading"><i class="fa fa-book" aria-hidden="true"></i> Learning &amp; Research Resources</h2>
<p class="resources-intro">A compact collection of courses, books and reading lists. Expand a topic to explore.</p>
<div class="research-resources" markdown="1">
<details class="resource-group" markdown="1">
<summary><i class="fa fa-graduation-cap" aria-hidden="true"></i> Courses <span>15 selected courses</span></summary>

- Stanford [CS 329Z: Engineering AI Agents](https://cs329z.stanford.edu/) by Diyi Yang, Michael Ryan and John Yang
- UMASS [COMPSCI 514: Algorithms for Data Science](https://people.cs.umass.edu/~cmusco/CS514S20/schedule.html) by Cameron Musco
- CMU [Database Systems (15-445/645)](https://15445.courses.cs.cmu.edu/fall2019/schedule.html) by Andy Pavlo
- CMU [Advanced Database Systems (15-721)](https://15721.courses.cs.cmu.edu/spring2020/schedule.html) by Andy Pavlo
- UIUC [Algorithms for Big Data (CS498ABD)](https://courses.engr.illinois.edu/cs498abd/fa2020/) by Chandra Chekuri
- CMU [Algorithms for Big Data (15-859)](http://www.cs.cmu.edu/~dwoodruf/teaching/15859-fall20/index.html) by David Woodruff
- Harvard [Algorithms for Big Data (CS 229r)](http://people.seas.harvard.edu/~minilek/cs229r/fall15/index.html) by Jelani Nelson
- Columbia [Algorithms for Massive Data (COMS E6998-9)](http://www.cs.columbia.edu/~andoni/algoS19/index.html) by Alexandr Andoni
- Utah [Models of Computation for Massive Data (cs7960)](https://www.cs.utah.edu/~jeffp/teaching/cs7960.html) by Jeff Phillips
- NUS [Algorithms at Scale (CS5234)](https://www.comp.nus.edu.sg/~gilbert/CS5234/) by Seth Gilbert
- Dartmouth [Data Stream Algorithms (CS 35/135)](https://www.cs.dartmouth.edu/~ac/Teach/CS35-Spring20) by Amit Chakrabarti
- MIT [Advanced Data Structures (6.851)](http://courses.csail.mit.edu/6.851/spring14/) by Erik Demaine
- NTU, Taiwan [Machine Learning (2021,Spring)](https://speech.ee.ntu.edu.tw/~hylee/ml/2021-spring.html) by Hung-yi Lee
- UCR [Algorithm Engineering (CS 260)](https://www.cs.ucr.edu/~ygu/teaching/algeng/algeng.html) by Yan Gu
- CMU [15-451/651: Algorithms](https://www.cs.cmu.edu/~15451-s19/) by Anupam Gupta and David Woodruff

</details>

<details class="resource-group" markdown="1">
<summary><i class="fa fa-book" aria-hidden="true"></i> Books &amp; Foundations <span>16 references</span></summary>

#### Mathematics, Algorithms and Data Structures
- [Mathematical Foundations for Data Analysis](https://mathfordata.github.io)
- [Mathematics for Machine Learning](https://mml-book.com)
- [Foundations of Data Science](http://www.cs.cornell.edu/jeh/book.pdf)
- [Foundations of Machine Learning](https://cs.nyu.edu/~mohri/mlbook/)
- [Introduction to Linear Algebra](http://math.mit.edu/~gs/linearalgebra/)
- [Randomized Algorithms](https://www.cambridge.org/core/books/randomized-algorithms/6A3E5CD760B0DDBA3794A100EE2843E8)
- [Sketching as a Tool for Numerical Linear Algebra](http://www.cs.cmu.edu/afs/cs/user/dwoodruf/www/wNow3.pdf)
- [High-Dimensional Probability: An Introduction with Applications in Data Science](https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-book.pdf)

#### Database, Data Management, Parallel and Distributed Computing
- [Designing Data-Intensive Applications](http://xfido.com/pdf/designing-data-intensive-applications.pdf)
- [Shared-Memory Parallelism Can Be Simple, Fast, and Scalable](http://www.cs.cmu.edu/~jshun/thesis.pdf)
- [Small Summaries for Big Data](http://dimacs.rutgers.edu/~graham/ssbd.html)

#### Data Mining and Machine Learning
- [Mining of Massive Datasets](http://www.mmds.org)
- [Probabilistic Machine Learning: An Introduction](https://probml.github.io/pml-book/book1.html)
- [Probabilistic Machine Learning: Advanced Topics](https://probml.github.io/pml-book/book2.html)
- [The Elements of Statistical Learning](https://hastie.su.domains/Papers/ESLII.pdf)
- [Pattern Recognition and Machine Learning](https://www.microsoft.com/en-us/research/publication/pattern-recognition-machine-learning/)

</details>

<details class="resource-group" markdown="1">
<summary><i class="fa fa-file-text-o" aria-hidden="true"></i> Reading Lists <span>5 collections</span></summary>

- [DBMS Indexology](https://github.com/yingjunwu/DBMS-Indexology)
- [Papers on Graph Analytics](https://people.csail.mit.edu/jshun/graph.shtml)
- [Awesome Database Learning](https://github.com/pingcap/awesome-database-learning)
- [Quals Reading List in Databases](https://db.cs.washington.edu/internals.html)
- [Paper Reading List by Luna](https://lunadong.com/resources.htm#paper)

</details>

<details class="resource-group" markdown="1">
<summary><i class="fa fa-compass" aria-hidden="true"></i> Research Links <span>Datasets, rankings &amp; awards</span></summary>

- [Datasets on this website]({{ base_path }}/datasets/)
- [ConfSearch](https://confsearch.ethz.ch/?query=ECML-PKDD+WWW+CIKM+AAAI+WSDM+ICDM-1+IJCAI+SIGMOD+VLDB+KDD+ICDE+SIGIR+PAKDD+ICML+ICLR+NeurIPS&sortby=deadline)
- Rankings: [CCF](https://www.ccf.org.cn/Academic_Evaluation/By_category/) · [CORE / ICORE](https://portal.core.edu.au/conf-ranks/?source=ICORE2026) · [Tsinghua](https://numbda.cs.tsinghua.edu.cn/~yuwj/TH-CPL.pdf) · [Osmar Zaiane](https://webdocs.cs.ualberta.ca/~zaiane/htmldocs/ConfRanking.html)
- [Best Paper Awards in Computer Science](https://jeffhuang.com/best_paper_awards.html)
- [Upcoming Conferences](http://www.conferencelist.info/upcoming.html)
- [CSRankings](http://csrankings.org)

</details>
</div>

<script type="application/json" id="conference-snapshot">{{ site.data.conference_deadlines | jsonify | replace: '<', '\u003c' }}</script>
<script type="module" src="{{ site.baseurl }}/assets/js/conference-deadlines.mjs?v={{ site.time | date: '%s' }}"></script>
