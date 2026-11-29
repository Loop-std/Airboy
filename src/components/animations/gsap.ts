"use client";

import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP, CustomEase);

const cinematicEase = CustomEase.create("cinematic", "0.22, 1, 0.36, 1");

export { cinematicEase, gsap, ScrollTrigger, useGSAP };
