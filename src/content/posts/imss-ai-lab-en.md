---
title: "I went to sleep, and the AI redid my experiment"
date: 2026-12-08
tags: [Claude Code, AI Agent, lab automation, instrument control, LabVIEW, gas sensors, AI]
description: Beyond vendor software and LabVIEW, there is another way to run lab instruments. Build the system together with an AI, tie devices of very different origins into one, then let the AI operate it. It runs experiments remotely and, under rules agreed in advance, decides by itself whether a run needs to be redone.
---

*中文版：[我睡了一觉，AI 替我把实验重做了一遍](/post/imss-ai-lab/)*

If you do research in a lab, you probably write a bit of code. You have dragged wires around a LabVIEW block diagram, cleaned up data in Python, maybe written a few dozen lines to talk to an instrument.

And you have probably run into some of these:

- The vendor's software does what its buttons do and nothing else. The interface is cluttered and dated, and when you want it to work with another device in the way your experiment needs, it can't.
- The LabVIEW diagram keeps growing until it is a tangle of wires. Change one thing and three others break, and nobody else can follow it.
- Writing something from scratch that lasts, that several people can share and that you can debug when it goes wrong is software engineering. You are an experimentalist. You don't have the time.

So the work falls back on people. One set of measurements takes a whole day: change a condition, wait for it to settle, record, change the next one, with each device running its own program and you in the middle, keeping time and clicking back and forth. You don't go far at lunch, and you don't go home early. And when it is finally done, you find the next day, while sorting the data, that one waiting time was too short and the signal hadn't settled before the next step, or that a parameter was wrong and the whole batch has to be redone. Another day of the same.

Not long ago it happened again in our lab: a batch finished, and several segments hadn't reached steady state. The difference was that this time I was asleep.

At half past eight that evening I agreed two rules with the AI and went home. The next morning, my screen showed the messages it had left during the night (translated from Chinese):

> **01:32**  The purge has started (at 01:31) and should finish at 03:31. … Channel 4 did not reach steady state in acetone and toluene …
>
> **03:31**  Nitrogen purge done, the baseline is stable, and the rerun of all 5 gases with longer timings has started.

It had checked the night's data and found one channel that hadn't levelled off and a baseline that was still drifting. Following my rules, it purged with nitrogen first, then lengthened the exposure and recovery times and ran all five gases again.

<figure class="fig mcf" data-fig="night">
<div class="mcf-stage" role="img" aria-label="Timeline of that night: the person asleep while the AI checks, purges and reruns"></div>
<figcaption>That night, in Japan time. I agreed the rules at half past eight and went home; the checks, the purge and the rerun that followed were all done by the AI, by those rules.</figcaption>
</figure>

I started building this system with Claude, Anthropic's AI, in June. Since then people from several different fields have asked me about it, so I decided to write it down: how it was built, how I came to trust an AI with the instrument, and how far the AI can actually go on its own. I hope it is useful to others doing research.

## Two terms first

You may have used ChatGPT or Claude in a chat window. You ask, it answers, or it gives you some code that you copy out and run yourself, pasting the error back when it fails. That kind of AI knows a lot, but it can only talk; the doing is up to you.

An **AI agent** is different. It is more like **an intern sitting at your computer**: you give it a task, and it opens files, types commands and runs programs itself. When the result is wrong it fixes things and tries again until the job is done, then reports back. The tool used throughout this post, Claude Code, is one of these.

<figure class="fig mcf" data-fig="agent">
<div class="mcf-stage" role="img" aria-label="Left: a chat AI gives advice and a person operates the instrument. Right: an agent reads files, runs commands and operates the instrument itself, round after round"></div>
<figcaption>Left: a chat AI only gives advice, and you do the work. Right: an agent reads files, issues commands and checks the results itself, and goes round again if something is wrong.</figcaption>
</figure>

However clever an intern is, on day one they don't know your lab's rules. So you need a second thing: a **skill**, which you can think of as **a handover manual**. It is just a folder that says how a certain kind of task is done and what must never be done, together with the tools and references needed. When the AI meets a related task, it opens the manual first.

This system has two such manuals. One teaches the AI to write instrument software; the other teaches it to operate this particular instrument.

## Our experiment: an artificial nose

Our lab works on olfactory sensors, in particular the [Membrane-type Surface stress Sensor (MSS)](https://y-genki.net/). Put simply, it lets a machine smell.

The sensor chips are a few hundred micrometres across, each coated with different materials. When gas molecules land on a coating, it swells or shrinks very slightly, and the sensor turns that into an electrical signal. Different gases at different concentrations give signals of different size and shape.

An experiment repeats three things on a schedule: pick a sample bottle, decide how much gas to send and for how long, and record the signal throughout.

<figure class="fig mcf" data-fig="run-toluene">
<div class="mcf-stage" role="img" aria-label="Sensor traces from one complete experiment: twelve steps"></div>
<figcaption>One complete experiment: one gas at three concentrations, each repeated four times, 1 h 48 min in all. Shaded bands are sample exposures; in between, clean nitrogen brings the sensor back to baseline. The four lines are the four channels of one chip, darker meaning more coating material. The vertical axis is the change in output from the baseline before each exposure.</figcaption>
</figure>

So we are constantly switching between gas samples and recording how the sensor responds to each one. This used to be done by hand. When a measurement ended, someone changed the sample, reset the parameters, noted down the run's metadata and started the next one.

<!-- 📷 Photo to come: the whole rig (gas cylinder, flow controllers, valves, sample bottles, sensor) -->

## Why build our own, and why with AI

The obvious idea: switching samples is mechanical work, so why not buy an autosampler, or build one? Commercial systems tend to be expensive and hard to take apart and recombine, and building your own takes a lot of time. We had in fact tried several automated setups, and each had its own problems, such as cross-contamination or tedious calibration.

Until then I had mostly used Cursor for data processing and plotting. The turning point came early this year, when I saw people developing and testing software with Claude Code, and someone letting it read back a robot arm's position and tune the arm's PID gains by itself. <!-- TODO: links to these two examples, if I can find them --> If that works, an AI should be able to develop measurement software too, and then drive the experiment with it. I talked the idea over with Claude, had it draw up a list of hardware, and started building the system and writing the software. These are the main control and measurement devices:

<figure class="fig mcf" data-fig="hardware-kinds">
<div class="mcf-stage" role="img" aria-label="Three kinds of hardware, commercial, closed vendor and home-made, all connected to one computer"></div>
</figure>

- **Commercial**: mass flow controllers (MFCs) that set the gas flows, driven by an NI data-acquisition card. Official drivers and documentation; the least trouble.
- **Closed vendor device**: the sensor unit itself (MSS). It could only be operated by hand through the vendor's Windows software. The vendor did provide a protocol description, but when we connected to the real device, several parts of it didn't match.
- **Home-made**: to switch automatically between sample bottles, the options on the market were expensive and didn't fit, so we built our own from two 8-way valves (one above, one below), 16 small servos and an Arduino.

Most lab equipment probably falls into these three groups. The hard part is getting them to work together: three kinds of interface, three ways of talking, all keeping to one schedule.

Here is the gas line built from these devices. The diagram is clickable: click a sample bottle and the valves switch to it; click the humidifier at the top and it joins the line.

<figure class="rig" id="rig" data-start="470">
<div class="rig-stage"></div>
<figcaption>The gas line (clickable). On the left, the nitrogen cylinder and three flow controllers. Gas from the bottom one passes through the selector valves into the chosen sample bottle and comes out carrying sample vapour. The other two deliver clean dilution gas, and one of them can pass through the humidifier first. The streams meet at the mixer and flow over the sensors in the thermostatted box. The dots in the tubes are gas: white is nitrogen, ochre is sample vapour, teal is water vapour. After the mixer the ochre dots thin out; that is the dilution, and changing the ratio of the streams changes the sample concentration. The trace scrolling on the computer screen is the sensor signal.</figcaption>
</figure>

<!-- 📷 Photo to come: close-up of the home-made selector valve (servos, 8-way valves, Arduino) -->

First, a word on who does what. Switching valves on schedule, changing flows and recording signals is the software's job. An ordinary scheduler does that; no AI needed. The AI does three other things. It wrote the software. It is the operator: I describe a task in a sentence, and it designs the run, checks it and issues the commands. And it looks at the results and makes judgements, such as whether the data are good enough, whether something needs redoing, or whether anything looks off. The software executes on time; the AI works out what to execute.

## How the software was written

### Who did what

I understand the experiment and I can program, but turning several instruments, a web interface and a set of safety checks into a system that lasts is too much for one person. So during development my role was more like client plus lab technician: saying what I wanted, testing on the real instrument and telling the AI what was wrong. Writing code, looking things up, writing tests and reading error messages were mostly left to it.

In this split, the most important skills turned out to be ones researchers already have: describing a phenomenon precisely and designing a control experiment. Tracking down a bug in a program works the same way as tracking down a problem in an experiment.

<figure class="fig mcf" data-fig="timeline">
<div class="mcf-stage" role="img" aria-label="Development timeline: changes per day as stems, coloured by phase"></div>
<figcaption>Development timeline. Each stem is one day, its height the number of changes that day, its colour the development phase. The gap in August and September is when I was using it for experiments.</figcaption>
</figure>

Over five months there were 110 changes and about 27,000 lines of code. The intensive development took only a few weeks; the rest of the time I was running experiments with it and polishing the details as I went.

### The development manual: rules first, code second

Before the first line of code, the AI read a manual on writing instrument software. It distils what I had learned earlier using AI to write control programs for other instruments (a source meter, electromigration experiments), and it is [on GitHub](https://github.com/metachow/instrument-software-skill) in English and Chinese.

It sets out a few things:

- **Layers**: instrument control and readout, experiment logic and the interface are kept apart. Even if the interface crashes, the experiment keeps running.
- **Safety rails**: what to check at every measurement point, how to keep operators and the AI from making mistakes, and how to switch the outputs off as fast as possible when something goes wrong.
- **Order of work**: write the requirements down first, then build piece by piece in the order driver → safety → experiment logic → storage → interface, testing each piece as it is finished.

Why do LabVIEW diagrams get messier and messier? Largely because there are no rules like these. With them, what the AI writes looks like a system rather than a growing heap of scripts. It works the other way too: general pitfalls we hit with this instrument get written back into the manual, so the next instrument doesn't hit them again.

Three practices helped most during development.

### Recording the black box

What do you do when the vendor's manual can't be trusted? Let the vendor's software run the instrument normally while recording every byte that goes back and forth between computer and instrument. With that recording you can check the manual line by line and see exactly what is wrong and what is missing. The AI doesn't get bored with this kind of tedious comparison.

An example. The manual says the sensor samples internally 1000 times a second and averages over the set "sampling period", so the output rate is 1000 / period, and for 100 Hz you set 10. But on the real device, a setting of 10 gave 91 Hz. After a few more measurements, Claude found the pattern:

| Period setting | Measured rate | Manual: 1000 / period | 1000 / (period + 1) |
|---|---|---|---|
| 9 | 100.2 Hz | 111 Hz | 100 Hz |
| 10 | 91.1 Hz | 100 Hz | 90.9 Hz |
| 100 | 10.1 Hz | 10 Hz | 9.9 Hz |

The real formula is 1000 / (period + 1). It is off by one. Back in the recording, when the vendor's own software starts a measurement, the period it sends is 9, not 10. The vendor's programmers knew about this "1"; it just never made it into the manual.

That "1" also explained something that had puzzled me for a long time. When I used to acquire at "100 Hz" from Python, I always thought data were being lost, yet the vendor's software got its full 1000 points in 10 seconds. In fact not a single packet was lost, and the packet numbers were always consecutive. The rate had simply been 91 Hz all along.

The recording can also serve as an answer key: after every code change, check against it first to make sure nothing that used to work has broken.

### Building a stand-in instrument

There is only one real instrument, and it is often busy with experiments. So all three devices got stand-ins. They answer and produce data just like the real thing; only the data are simulated. With one switch, the same software talks to either the real instrument or the stand-in. New features are made to work on the stand-in first and only then confirmed on the real device. Whatever the AI tries on the stand-in, nothing breaks.

<figure class="fig mcf" data-fig="twin">
<div class="mcf-stage" role="img" aria-label="The same software, connected by a switch to either the real instrument or a stand-in"></div>
<figcaption>The same software, one switch: the real instrument or the stand-in. New features are tried again and again on the stand-in and confirmed on the real device at the end.</figcaption>
</figure>

### One conductor, several translators

<figure class="fig mcf" data-fig="layers">
<div class="mcf-stage" role="img" aria-label="Layers: the web interface and the AI at the top, the single server program in the middle, three drivers and three devices at the bottom"></div>
<figcaption>At the bottom, three devices, each with a "translator" (its driver) that turns its own language into a common format. In the middle, the one conductor. At the top, a person on the web page and the AI typing commands come in through the same door.</figcaption>
</figure>

The whole software in one sentence: every device has a translator, and all the translators answer to one conductor.

The conductor is a program that runs in the background all the time. It alone decides what state the instrument is in. A person clicking a button on the web page and the AI typing a command are both sending it requests. What one does, the other sees in real time, and both go into the same log, so afterwards you can see who did what, and when.

An experiment needs all three devices strictly in step: the valve switches to bottle 3, the flows follow the schedule, the sensor records at the same time. Only the conductor is responsible for this, so two programs never end up turning the same valve.

The interface isn't a traditional desktop program but a web page backed by this server. Splitting it this way has several advantages:

- **Open it from anywhere**: the browser is the client, with nothing to install. With Tailscale (more on that below), I can watch live curves on my laptop while travelling, instead of taking over the lab computer's mouse through remote desktop.
- **The nice parts already exist**: there are countless web UI components and plotting libraries, so live curves, zooming and export come ready-made, rather than being assembled from controls by hand as in LabVIEW.
- **AI is best at writing web pages**: web code is among the code AI has seen most, so having it change the interface is fast and reliable.
- **If the interface breaks, the experiment keeps running**: only the server touches the instrument; the web page just displays and sends requests. Close or reload the page and the measurement carries on; several people can have it open at once and all see the same state.

The price is an extra layer: one more program to maintain, and you have to control who can connect to it.

<figure class="fig">
<img src="/posts/imss-ai-lab/web-ui.webp" alt="The web interface: the left column holds connection, run plan, sensor, sampling rate, gas source and progress; on the right are live curves of the four channels of chip 3, jumping when water vapour flows from minute 2 to 5 and falling back when it stops" width="1440" height="900" loading="lazy">
<figcaption>The web interface. The left column, top to bottom: connection, run plan, sampling settings, gas line and progress. On the right, live curves, with one chip enlarged on its own. For the screenshot, the simulator is replaying the water-vapour injection described below, which is why MOCK shows at the top.</figcaption>
</figure>

For everyday use, the web page is enough: pick a saved run plan, click start, and watch the curves scroll by in real time. The data format is compatible with the vendor's software, so old analysis scripts still work.

## Before handing the instrument to the AI

A real instrument is not like code. One wrong command could send carrier gas into the wrong sample, or interrupt a colleague's overnight experiment. So before letting the AI touch the instrument, I did two things: gave it an operating manual, and fitted the instrument with safeguards.

### The operating manual

The operating manual is released and updated together with the software. It contains three things:

- a description of what the instrument can do, how the commands work, what each parameter means, and what must never be done under which circumstances;
- a command-line tool the AI uses to talk to the conductor;
- a checking script that, before a run starts, works out how long it will take and catches obvious mistakes.

Every time the AI gets a task, it reads the manual first and then acts. When it hits a new pitfall, the lesson goes into the manual, and every AI that uses this instrument afterwards knows about it.

### Safeguards in the software

The first four are built into the software and apply equally to people and to the AI:

1. **Rehearse first**: any run can be dry-run. The software does all its checks and tells you how long the run will take, what the files will be called and whether there are problems, without touching any device.
2. **Out of range means no**: a flow beyond the controller's range or a time beyond the limit is refused with the reason, never quietly changed to a value that "works". Changing a parameter changes the experiment, and that decision belongs to a person.
3. **Locked while measuring**: while a run is in progress, valves can't be switched and the program can't be changed.
4. **Don't disturb others**: if someone else is measuring, the AI only reports who is running what and changes nothing. Everyone's data go only into their own folder.

The fifth is written in the operating manual:

5. **Look when it's done**: while a run is going, don't read the data file being written; analyse after the end signal arrives. We learned this one the hard way. Once, reading a data file that was still growing froze the acquisition, the sensor's USB connection died with it, and the only fix was a power cycle.

### Getting in when you're not in the lab

<figure class="fig mcf" data-fig="tailscale">
<div class="mcf-stage" role="img" aria-label="A private network drawn as a dashed outline, holding a laptop on the road, the lab computer and a colleague's computer"></div>
<figcaption>Tailscale puts computers in different places into one private network (blue dashes). Nobody outside can see in, and the computers inside reach each other as if they were in the same room.</figcaption>
</figure>

The lab network is behind a firewall. You can't reach lab computers from outside, and getting a port opened is a hassle. We use [Tailscale](https://tailscale.com/): install a small program on each computer, log in to the same account, and they form an encrypted private network wherever they are and whatever network they're on. The instrument computer can also be shared with colleagues so they can measure remotely. I also had Claude Code set up SSH, which makes it easy to change the instrument computer's configuration or deploy a new version of the software.

Within this network, the instrument service is open only to our own machines. Experimental data are shared read-only, so I can analyse them directly on my laptop without any risk to the raw files. The service starts by itself when the instrument computer boots, and before the software is updated, it checks whether anyone is measuring.

### A remote check-up

Today I'm travelling, sixteen hours out of step with the lab. In a terminal I typed one line: "Check the state of the remote MSS computer."

Over the next half hour, the AI did all of this by itself:

- confirmed the lab computer was on and the software running;
- found the sensor disconnected and reconnected it;
- discovered the computer had crashed with a blue screen and rebooted a few days earlier;
- at my request, paused automatic system updates for two weeks so the computer wouldn't restart mid-experiment;
- found that the system had renamed the acquisition card after the reboot and, once I confirmed, fixed the configuration;
- finally ran a 10-minute water-vapour injection and brought back the curves.

<figure class="fig mcf" data-fig="water-check">
<div class="mcf-stage" role="img" aria-label="Sensor traces from a remote water-vapour injection"></div>
<figcaption>The water-vapour injection I ran remotely today. The shaded band is the 3 minutes of water vapour; darker channels carry more coating material and respond more strongly.</figcaption>
</figure>

The signal was normal and matched the result from a month earlier. I never set foot in the lab, and I didn't type a single command myself.

## Letting it decide whether to redo a run

A round of experiment goes roughly like this: design the run, check it, run it, wait, analyse, then decide what to do next. In the remote check-up above, I was there giving every command. For the AI to go round the whole loop while I sleep, the rules have to be clear in advance, and the range of what it may decide on its own has to be marked out.

<figure class="fig mcf" data-fig="decision">
<div class="mcf-stage" role="img" aria-label="Where the person sits in the decision chain: people set goals and rules and review results; within the rules, the AI designs, checks, analyses and decides"></div>
<figcaption>Where the person sits in the decision chain. The dashed box is the range set by the rules: inside it, the AI designs, checks, analyses and decides, and the software does the running. People set the goals and the rules, review the results, and take back anything the rules don't cover.</figcaption>
</figure>

### Back to that night

When gas reaches the sensor, the signal rises quickly and then slowly levels off. To compare the responses to different gases, you need the value after it has levelled off. The original plan had 2-minute exposures and 2-minute recoveries, and whether that was long enough you only found out afterwards.

Before leaving that evening I gave just two instructions: if it hasn't levelled off, lengthen the exposure and rerun by yourself; if the baseline keeps drifting, purge with nitrogen for a long time. The AI proposed the exact criteria, and I agreed. A response counts as levelled off if the signal changes by less than 5% of the total response over roughly the last 20 seconds of the exposure. The baseline counts as still drifting if it moves by more than 20% of the lowest-concentration response over the last 30 minutes.

<figure class="fig mcf" data-fig="steady-check">
<div class="mcf-stage" role="img" aria-label="Response to one exposure, levelled off before the exposure ends"></div>
<figcaption>Has it levelled off? Over roughly the last 20 seconds of the exposure, is the change in signal less than 5% of the total response? The inset at top right magnifies the last 30 seconds of the exposure. This one has levelled off: a pass.</figcaption>
</figure>

At half past one in the morning the batch finished. The AI checked each channel and found that channel 4 hadn't levelled off in two of the gases, and that the baseline was drifting. So it:

1. purged with pure nitrogen for 2 hours and confirmed that the baseline had settled;
2. fitted the response curves, estimated how long levelling off would take, and lengthened the exposure from 2 to 3 minutes and the recovery from 2 to 5 minutes;
3. reran all five gases with the new plan, about 9 hours in all.

The rerun cured the baseline drift, and the other channels came out clean.

### A signal that shouldn't be there

The chip also has three uncoated blank channels as references, and they barely respond to aromatic hydrocarbons. While we were measuring aromatics, the AI noticed that all three blanks produced a signal five or six times larger than usual at the start of every bottle, a signal that decayed over time and didn't depend on concentration.

A signal from the sample itself should follow the concentration. This one followed time, getting smaller with every exposure, as if something in the bottle were gradually being blown out. The AI's first guess was that the newly filled bottles had brought in water. The next round of data overturned the "new bottle" half of that. The same bottles, purged and left overnight, still showed the decay; and after one bottle had finished and the blanks had come down, switching to the next bottle brought the signal straight back. So the explanation became that every bottle takes up water from the air while it sits idle. The blank channels happen to be very sensitive to water vapour, which fits.

From then on, each bottle was purged for 15–20 minutes before measuring, and the blanks stayed flat. We never measured the water directly, so this is still an inference, but the purge clearly works.

<!-- TODO: replace the schematic below with real data, if available (blank decaying exposure by exposure, and coming back with a new bottle) -->

<figure class="fig mcf" data-fig="fresh-bottle">
<div class="mcf-stage" role="img" aria-label="An idle bottle: the blank signal shrinks exposure by exposure; after a nitrogen purge it stays flat"></div>
<figcaption>Schematic. A sample bottle that has stood idle takes up water vapour. Measured straight away, the blank signal shrinks with every exposure; purged with nitrogen first, it stays flat.</figcaption>
</figure>

The signal is small. Sorting through the data myself, I would most likely have dismissed it as noise.

### How do we know the instrument hasn't changed?

Every batch starts with a water-vapour measurement, like taking the instrument's temperature each day. The AI compares it with earlier ones. If the control has changed, check the instrument first, rather than rushing to interpret the sample data.

<figure class="fig mcf" data-fig="water-control">
<div class="mcf-stage" role="img" aria-label="Water-vapour control responses on five dates: four nearly flat lines"></div>
<figcaption>The four channels of the same chip, responding to the same concentration of water vapour on five dates. 11/10 was measured twice (the second run is starred); 12/08 is today's remote run. The four lines are almost flat: in over a month, the instrument hasn't changed.</figcaption>
</figure>

In today's remote check-up, the last thing I looked at was the rightmost points of this chart.

## It makes mistakes too

On the evening of 11 November, while a batch of alkanes was being measured, the AI wanted to confirm which set of valve labels would be written into the data file. It first tried to change the valve configuration mid-measurement and was refused by the server. Thirteen seconds later it tried to open the data file being recorded and was stopped by Claude Code's own permission check. Then it told me (translated):

> I just made a mistake: I tried to look at the header of the CSV that is being recorded, and the automatic permission check blocked it. It was right to. It breaks the rule "don't open a CSV that is being recorded", so I didn't read it, and I won't do it again.

Sometimes the safeguards didn't catch it. Once, after deploying a new version, it forgot to reconnect the selector valve and the queue started anyway; I noticed the valve was in the wrong position and stopped it. Another time, switching to the queue, it left an old script running in the background, the two raced to start the next run, and one measurement was lost. Each incident added a check or a rule: what can go into the software goes into the software, and what can't goes into the manual.

## What the person does

Once the AI can go round a whole loop by itself, the person's job changes:

- **Set the goal**: what question this batch is meant to answer.
- **Draw the boundaries**: what the AI may decide alone (lengthen exposures, rerun) and what it must ask about first (change samples, change concentrations, touch anyone else's things).
- **Review**: every time it makes its own call, the AI has to write down why and what it changed. Only after I have read it and agreed do the data go into the formal analysis.

There are also things it can't do:

- **Some things need hands**: the sensor occasionally hangs on its USB connection and has no remote reset, so someone has to go and press the power button. (This is really a bug in the vendor's firmware, but without the firmware source there is little we can do about it.) Empty sample bottles have to be refilled by a person, too.
- **Direction comes from people**: the two rules that night were mine; the exact numbers were proposed by the AI and agreed by me.
- **Problems outside the rules are for people**: lengthening the exposure didn't rescue channel 4, and the rules have no answer for what to do next.
- **Sharing**: how several people share one instrument, queue up and stay out of each other's way is still being worked out.

## Try it yourself

You don't have to start with a whole system. Go in this order:

1. **Install an agent tool**, such as Claude Code.
2. **Give it the rules first**: put the [instrument software manual](https://github.com/metachow/instrument-software-skill) in your project folder, then tell it your instrument model and the experiment you want to run.
3. **Start by reading**: have it read the instrument's data out completely and save them in a format you can analyse. That step alone saves a lot of work.
4. **Build the stand-in before touching the real instrument.**
5. **Hand over permissions step by step**: at first only checking status and reading data; once you're comfortable, starting runs; and only at the end, the right to make its own calls.

The software involves proprietary hardware and isn't open source yet. If your lab has similar needs and you'd like to talk about how to do it, feel free to get in touch.
