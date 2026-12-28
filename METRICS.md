# Metrics

## North Star

The proposed North Star is qualified reports per week, defined as completed reports showing more than $1,000 in estimated monthly savings. The threshold matches the product's prominent Meterline offer. This measures whether the tool reaches teams with meaningful potential savings. The estimate depends on user inputs and model assumptions, so it should be interpreted as an indication of opportunity. A report can qualify even if its author never books a call.

## Input metrics

1. Relevant landing visits by acquisition channel. These show whether distribution reaches the intended audience.
2. Report completion rate. Divide completed reports by visits that started the workload form. Review where people stop and whether the manual path remains usable.
3. Qualified share of completed reports. Divide reports above the savings threshold by all completed reports. A low share may indicate a mismatch between the audience and the product.

## Instrumentation

Instrument form start and report completion first, with a consistent channel identifier where available. Record aggregate counts and avoid sending raw workload descriptions to analytics. Add call-request events to understand the next step after a qualified report. Track booked calls and paying customers in the sales process with an agreed attribution window. These events are proposed instrumentation and have not been implemented or measured.

## When to change direction

Review the funnel weekly. If qualified reports remain near zero after the initial outreach period, examine whether visitors have enough spend to benefit and whether the estimate is credible. Interview real users before changing the target segment. TODO: Set a numeric pivot threshold and review period with the owner after establishing a baseline. Daily active users would be a poor primary measure for a tool used around invoice and planning cycles.

A proposed review trigger is zero qualified reports after 100 completed
reports. Investigate audience fit and calculation assumptions before deciding
whether to change direction. This threshold is a hypothesis for review.
