---
title: "AI test-case generation from Jira user stories"
summary: "A Python service that reads user stories from Jira, generates test cases with an LLM, checks them against quality rules and publishes them to Xray, run by a GitLab CI/CD pipeline."
result: "User stories turned into linked Xray test cases, with no manual writing"
categories: ["Automation & AI", "CI/CD"]
tags: ["Python", "LLM", "GitLab CI/CD", "Jira", "Xray", "Prompt engineering"]
stack:
  - { name: "Python", does: "The service: reads the stories, calls the model, checks the output and publishes it." }
  - { name: "LLM", does: "Writes the test cases and KPIs from each user story." }
  - { name: "Prompt engineering", does: "Gherkin titles, acceptance criteria and a control loop that sends weak answers back." }
  - { name: "Jira", does: "The source: user stories pulled through the Jira API." }
  - { name: "Xray", does: "Where the generated test cases are inserted and linked back to the stories." }
  - { name: "GitLab CI/CD", does: "Runs the whole flow as a pipeline." }
role: "Developer, AI and CI/CD integration"
year: 2025
order: 3
live: ""
repo: ""
cover:
  image: "/images/projects/ai-test-generation/cover.png"
  alt: "Architecture: Jira user stories are validated, turned into KPIs and test cases by an LLM with a control loop, then inserted into Xray"
---

## The problem

In many QA teams, test cases are still written by hand. A tester reads each user story in Jira, works out its acceptance criteria, writes the steps and expected results, then copies everything into the test management tool. It works, but it is slow, repetitive and hard to keep consistent. Two testers rarely write the same story the same way, and the backlog grows faster than the tests.

The goal was to automate that step: start from the user stories that already exist and produce test cases a QA engineer can review and run, in the team's existing tools.

## What I built

A modular Python service, scheduled in GitLab CI/CD, that:

- **Collects user stories** from Jira through its REST API, keeping only those in the current sprint whose requirement status is _uncovered_.
- **Validates each story** before spending any AI time on it: it must have a clear title in Gherkin style, structured acceptance criteria, a complete description and the right status.
- **Asks an LLM for quality targets (KPIs)** first, then for the test cases themselves, in the _Action / Data / Expected result_ format that Xray expects.
- **Checks the output against those targets** and regenerates until it passes.
- **Publishes the test cases to Xray** and links each one to its user story, so coverage is traceable.

The code is split into three modules with one job each:

| Module                   | Responsibility                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| `jira_client.py`         | Authentication, fetching and validating user stories, creating tests in Xray, linking them to stories    |
| `user_story_parser.py`   | Extracting the title, description, story points and acceptance criteria, and building the prompt context |
| `test_case_generator.py` | Calling the models, generating KPIs and test cases, the validation loop and the fallbacks                |

## Keeping the AI in check

LLMs are good at writing test steps but bad at stopping. Without limits they invent extra cases, split one criterion into five, or return broken JSON. So generation happens in two steps.

**1. A KPI prompt sets the targets.** The model gets strict, deterministic rules and must answer with two numbers only:

- test cases = 2 × the number of distinct acceptance criteria, with at least 4 and at most 8
- steps per test case = 3, 4 or 5, depending on the story points

![The KPI prompt: fixed rules, explicit prohibitions and an exact JSON answer format](/images/projects/ai-test-generation/kpi-prompt.png "The KPI prompt, kept as a versioned text file")

**2. A test-case prompt generates against those targets.** It includes the story, its Gherkin scenarios and the KPIs, and asks for ISTQB-style cases with imposed action verbs ("Verify", "Validate", "Test") in an exact JSON structure.

The service then checks the result and loops until it is good enough:

````python title="test_case_generator.py (simplified)"
def generate_test_cases_validated_by_kpis(self, story_key):
    kpi = self.generate_kpi(story_key)
    if not kpi or "kpi" not in kpi:
        # Fallback when the KPI prompt fails: one case per criterion, 3 steps each
        story = self.jira.get_user_story_by_key(story_key)
        kpi = {"kpi": {"minimum_test_cases": len(story["acceptance_criteria"]),
                       "minimum_steps_per_test_case": 3}}

    prompt = self.create_prompt_for_test_case_generation(story_key, kpi)
    for _ in range(self.max_tries):
        cases = parse_json(self.generate_test_case_request(prompt))  # handles ```json blocks
        if meets_kpi(cases, kpi["kpi"]):
            return cases
    return None  # nothing is published to Xray unless it passed
````

Only test cases that pass the check are sent to Xray. Because the prompts live in plain text files tracked in Git, the rules can be tuned, compared (A/B) and reviewed without changing the code.

## Two models, compared

The generator talks to models through one interface, so the model is a configuration choice. The main model was a self-hosted LLaMA 3.3-based model. **Qwen** was used alongside it to benchmark the quality and consistency of the generated tests.

## Running it in GitLab CI/CD

The whole process runs as a scheduled pipeline in a clean Python container, with the Jira and model API tokens stored as protected CI/CD variables, never in the code.

```yaml title=".gitlab-ci.yml"
image: python:3.11

stages:
  - run-script

run-generate-script:
  stage: run-script
  script:
    - echo "Running scheduled test script"
    - pip install -r requirements.txt
    - chmod +x scripts/generate_tests.sh
    - ./scripts/generate_tests.sh
```

Dependencies stay small: `requests` for the Jira, Xray and model APIs, `python-dotenv` for local secrets, and `PyYAML` for configuration.

## The result

Here is one run on a sample story, step by step. The screenshots are in French because the Jira project was in French.

**1. The input: a user story in Jira.** It reads "As a student, I want to download course materials so I can study offline." It has a clear title, a description and acceptance criteria, and its requirement status is _UNCOVERED_ because no test covers it yet.

![A Jira user story with status UNCOVERED, before generation](/images/projects/ai-test-generation/user-story-before.png "Before: the story has no tests, so its status is UNCOVERED")

**2. The KPIs.** The story has three acceptance criteria, so the KPI prompt returned:

```json
{ "kpi": { "minimum_test_cases": 6, "minimum_steps_per_test_case": 4 } }
```

**3. The pipeline run.** The scheduled GitLab job generated six test cases, checked them against the KPIs and created each one in Xray, then finished with _Job succeeded_.

![GitLab job log listing the six created test cases and ending with Job succeeded](/images/projects/ai-test-generation/pipeline-log.png "The job log: one line per created test case (internal URLs hidden)")

**4. The output: tests linked to the story.** The story now lists its generated tests under _tested by_, for example "Verify the download of a valid course file", "Validate that a course file over 10 MB is rejected" and "Test the download with an unstable connection". Its status changed from _UNCOVERED_ to _NOTRUN_: covered, and ready to execute.

![The same story after generation, with the generated test cases linked under tested by](/images/projects/ai-test-generation/user-story-after.png "After: the story is covered by six linked test cases")

**5. A generated test case.** Each test is a manual Xray test with steps in the _Action / Data / Expected result_ format, starting from the link in the story.

![A generated Xray test with four steps: open the course page, click Download, check format and size, open the file](/images/projects/ai-test-generation/generated-test-case.png "Test case 1: four steps, each with an action and an expected result")

In short:

- **6 test cases with 4 steps each**, exactly matching the KPIs the system set for itself.
- **Created in Xray and linked** to the story, so coverage is visible right away.
- Positive and negative cases: a valid file, a file over 10 MB, an unstable connection, a missing file.
- QA engineers review and run tests instead of writing them from scratch.

## What's next

The same approach could cover non-functional tests (performance, security), and use feedback from reviewed tests to keep improving the prompts and models.
