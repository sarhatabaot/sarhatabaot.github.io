---
title: "Putting LineageOS 21 on a Lenovo Tab M9"
date: 2026-06-15
excerpt: "What I learned while replacing Lenovo's Android build with a vanilla LineageOS GSI: choosing the image, distinguishing Fastboot from Fastbootd, and debugging a tablet that only looked dead."
---

> **This is a retrospective, not an installation guide.** Unlocking a bootloader erases data, flashing the wrong image can leave a device unable to boot, and the exact recovery path depends on the device. I also did not keep a reliable record of the final `vbmeta` sequence, so I have deliberately not reconstructed one here.

I bought a Lenovo Tab M9 as a modest general-purpose tablet: something I could use as a Home Assistant dashboard, for video and web browsing, and for the occasional Android game. My model is the Wi-Fi-only **TB310FU**, with 4 GB of RAM, 64 GB of storage, and a MediaTek Helio G80.

I did not particularly want the Google software stack that came with it. What I wanted was a small Android installation without bundled Google apps or Play Services. The Tab M9 does not have a large device-specific custom-ROM community, so I eventually tried an unofficial LineageOS 21 Generic System Image, or GSI, built by Andy Yan.

The installation succeeded. As of December 2026, the tablet is still running that system. Getting there was less about typing the final flash command and more about understanding which mode the tablet was actually in, which diagnostic output I could trust, and which apparent failures were not failures at all.

## Why a GSI was possible

Project Treble separates the Android system from much of the device-specific vendor implementation. A **Generic System Image** supplies the system side of that boundary and can run on devices that meet the relevant Treble requirements. It is not the same as a ROM built and tested specifically for one tablet: hardware-dependent behaviour can still vary, and a working result on one model does not establish support for another.

The Tab M9 reported the properties I needed for this experiment: ARM64, Project Treble support, A/B partitions, and dynamic partitions. That made a GSI plausible, but not risk-free. Google's own [GSI documentation](https://developer.android.com/topic/generic-system-image/) warns that flashing is device-dependent, requires an unlocked bootloader, and needs a known recovery route back to the original system.

## Choosing the image

I used this build:

```text
lineage-21.0-20250621-UNOFFICIAL-arm64_bvN
```

The date in the filename is the image's build date, not the date I installed it. The important part for choosing the variant was `arm64_bvN`:

| Part | Meaning |
|---|---|
| `arm64` | 64-bit ARM |
| `b` | A/B, or system-as-root |
| `v` | Vanilla, without Google Apps |
| `N` | No bundled superuser |

Those meanings come from the [variant naming rules published with Andy Yan's builds](https://sourceforge.net/projects/andyyan-gsi/files/lineage-21-light/). I initially considered a `g` variant containing Google Apps, then realised that it contradicted the reason I was replacing the original system. The vanilla image was the better match for what I wanted.

## Preparing the Windows machine

My desktop runs Windows LTSC, where `winget` was not available. I used Scoop instead:

```powershell
scoop install adb
scoop install android-clt
sdkmanager "extras;google;usb_driver"
```

That gave me `adb`, `fastboot`, the Android command-line tools, and a USB driver I could assign through Device Manager while diagnosing the connection. Installing the tools was straightforward; interpreting the tablet's behaviour was not.

I enabled OEM unlocking and USB debugging, then unlocked the bootloader as part of the process. That erased the tablet, as expected. I no longer have a sufficiently reliable note of the exact Lenovo-specific unlocking sequence to publish it as a procedure, so I am not filling in the gap from memory.

## When `fastboot devices` was not the whole story

The first confusing symptom was that this command often returned nothing:

```powershell
fastboot devices
```

At the same time, commands such as these returned useful information:

```powershell
fastboot getvar unlocked
fastboot getvar current-slot
fastboot getvar all
```

The output identified the tablet as `TB310FU`, reported product `t6100a_wifi`, showed slot `a`, and confirmed that the bootloader was unlocked. Fastboot communication was clearly happening even though the device-listing command suggested otherwise.

That changed how I diagnosed the rest of the installation. Instead of treating one empty command as proof that the connection had failed, I started checking whether targeted `getvar` requests still received coherent answers.

## The distinction I had missed: Fastboot and Fastbootd

My largest conceptual mistake was treating **Fastboot** and **Fastbootd** as two names for the same mode.

Bootloader Fastboot runs outside Android userspace. Fastbootd is a userspace implementation, normally entered through recovery, that can manage logical partitions such as the dynamic `system` partition. Android's [Fastbootd documentation](https://source.android.com/docs/core/architecture/bootloader/fastbootd) describes the distinction and provides a useful test:

```powershell
fastboot getvar is-userspace
```

On this tablet, bootloader Fastboot returned:

```text
is-userspace: no
```

After running:

```powershell
fastboot reboot fastboot
```

the device entered Fastbootd and returned:

```text
is-userspace: yes
```

This was the point at which the earlier behaviour began to make sense. I had been reasoning about one flashing environment while sometimes interacting with the other. Checking `is-userspace` gave me an explicit state instead of relying on the wording shown on the tablet's screen.

## What I can—and cannot—reconstruct about the flash

I extracted a 4096-byte `vbmeta.img` from Lenovo's firmware package and made several attempts involving it. My notes record inconsistent results, but they do not establish whether the final successful boot depended on one of those attempts. The unlocked bootloader also reported `secure: no`, which added to my uncertainty at the time.

I do not want to turn an incomplete memory into a confident instruction. Android's GSI documentation discusses disabling Android Verified Boot with `vbmeta` where applicable, but the correct operation is device-specific. Anyone repeating this on another tablet needs a verified recovery plan and instructions appropriate to that firmware—not my partial record.

The part I did record clearly happened in Fastbootd. I verified `is-userspace: yes`, then flashed the system image:

```powershell
fastboot flash system system.img
```

After the flash completed, I entered recovery and formatted the user data. The tablet then rebooted with the expected orange-state warning for an unlocked bootloader.

## Waiting for the first boot

After the warning, the display appeared to do nothing. My first interpretation was that the installation had failed. Eventually the LineageOS boot animation—three moving circles—appeared. The tablet had simply needed substantially longer for its first boot than I expected.

That delay is easy to describe calmly afterward. During the installation, with an unofficial image on a device that had just been erased and flashed, it looked much more like a dead end. Waiting was the correct action, but I only knew that in retrospect.

## The tablet that only looked dead

Several days later, changing the display brightness appeared to crash the tablet. The screen went black and normal attempts to boot seemed to produce nothing. Fastboot and recovery still worked, so I considered display failures, damaged user data, and a broken boot slot.

Recovery printed warnings about a missing cache partition, an unknown platform device type, DRM, and bitmap loading. They looked serious when read together, but they did not identify the actual problem. The boot-slot state was more useful:

```powershell
fastboot getvar current-slot
fastboot getvar slot-successful:a
fastboot getvar slot-successful:b
```

The tablet reported slot `a` as current and successful. That meant Android had completed a successful boot before; the bootloader did not consider the active slot broken.

The eventual explanation was much simpler: the display brightness was so low that the screen looked completely black. The tablet had probably been booting while I was investigating a failure that did not exist.

The practical lesson was to check the rest of the system before equating a black display with a dead device. In this situation, `adb devices`, recovery access, Fastboot responses, and the slot-success state were independent clues that the tablet was still alive.

## The resulting setup

I installed Aurora Store, Home Assistant, Firefox, and VLC after the first boot. The resulting tablet runs Android 14 without bundled Google Apps, Play Services, or a bundled superuser. That meets the requirement I started with: a lightweight-feeling tablet that does not require me to sign into a Google account.

I did not take controlled measurements of memory use, battery life, or performance before and after the change, so I cannot turn that preference into a benchmark claim. What I can say is that the installation remains usable on this particular TB310FU months later.

## What stayed with me

The flash command was the least interesting part of the work. The useful lessons were about diagnosis:

- Fastboot and Fastbootd are different environments; `getvar is-userspace` made that difference observable.
- One empty diagnostic command did not outweigh several coherent responses from the device.
- Recovery warnings needed to be interpreted alongside boot-slot state and actual behaviour, not treated as a single verdict.
- A black screen described the display, not necessarily the state of Android.
- Destructive work deserves better notes. In particular, I should have recorded the exact `vbmeta` sequence while it was fresh.

The Tab M9 was not rescued by one clever command. It became understandable once I stopped treating every alarming symptom as the root cause and started asking what each piece of evidence actually established.
