# Research | What it changes for a learner

The product goal is transfer of diagnostic reasoning. The studies below informed design decisions or proposed additions. They do not establish outcomes for this app. Keep case data, learner estimates and actual physical measurements distinct.

| Evidence | Concrete decision | Check it |
|---|---|---|
| [Dunlosky et al., 2013](https://doi.org/10.1177/1529100612453266) on practice testing and distributed practice | Revisit a skill after a delay. Let students attempt it without prompts. | Can they select evidence after a week? |
| [Karpicke and Blunt, 2011](https://pubmed.ncbi.nlm.nih.gov/21252317/) on retrieval | Remove labels before asking a student to identify a part. Show the answer after the attempt. | Record first attempts separately from retries. |
| [Spanjers et al., 2012](https://www.sciencedirect.com/science/article/pii/S0360131511003411) on segmentation | Pause at meaningful boundaries such as the four strokes. Give learners independent control of time. | Ask which valve opens next. |
| [Bisra et al., 2018](https://eric.ed.gov/?id=EJ1186664) on self-explanation | Ask why an observation rules out an alternative. Use a reference answer for reflection. | Review the learner's actual reasoning. A keyword match cannot grade it. |
| [Atkinson, Renkl and Merrill, 2003](https://doi.org/10.1037/0022-0663.95.4.774) on worked solutions | Demonstrate a decision, remove a step, then ask for independent application. | Try a new machine. Fading alone cannot guarantee transfer. |
| [Wisniewski, Zierer and Hattie, 2020](https://doi.org/10.3389/fpsyg.2019.03087) on feedback | Show the test path, normal reference and a next move, alongside the score. | Can the student name a test to omit next time? |
| [Settles and Meeder, 2016](https://aclanthology.org/P16-1174/) on spacing | The language-learning paper inspired a memory estimate. Breakpoint uses fixed multipliers. | Comparison of predicted and observed delay is future evaluation. |
| [Doozandeh and Hedayati, 2022](https://doi.org/10.1080/24725838.2022.2099483) on troubleshooting simulation | Match visual detail to the task. Use isolation and context restoration. | Can the learner locate the component in the assembled machine? |

## Current score and scheduling

[engine.ts](../src/engine.ts) gives up to 40 for the fraction of informative tests, 25 for time relative to the reference, 15 for avoiding distractions, 10 for order and 10 for verification. For gearbox Case 01 the two reference checks total 10 minutes and earn 100 with proper verification. Adding the one-minute speed check gives 79.4. Notes, confidence and hints are separate. An ungraded explanation is not proof of mastery.

[history.ts](../src/history.ts) starts the half-life estimate at seven days. Independent success multiplies it by 1.6 and difficulty or hints by 0.7, clamped to 1–180 days. Recall estimate is 2 raised to minus elapsed days divided by half-life. Review is due below 0.5. Prefer a new case on another machine when available. Seven skill definitions exist. A case only observes its associated skills.

## Classroom evaluation still needed

Collect a baseline question, an unassisted immediate question and a delayed test on another machine. Separate independent and hinted scores. Have an instructor check explanation quality. Measure device usability and transfer to supervised practical work before claiming improvement. Use consented, de-identified data outside the public repository.
