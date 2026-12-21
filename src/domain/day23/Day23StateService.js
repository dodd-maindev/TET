import { storyState } from "../StoryState.js";

/**
 * Tracks all main-story and side-quest progression flags for Day 23 (Kitchen Gods Day).
 */
export class Day23StateService {
  /** Initializes clean Day 23 state flags, photo album, and observer listeners. */
  constructor() {
    this.listeners = new Set();
    this.reset();
  }

  /** Resets all Day 23 story and side-quest progression state. */
  reset() {
    this.isDay23 = false;
    this.phase = "morning";
    this.breakfastDone = false;
    this.momAtMarket = false;
    this.momReturnedHome = false;
    this.talkedMomAtMarketGate = false;
    this.hasCarp = false; this.hasCrowns = false; this.hasFlowers = false;
    this.marketMistakes = 0; this.marketCash = 0;
    this.hasGrandmaFlower = false; this.grandmaFlowerGiven = false;
    this.stoveCleaned = false; this.kitchenAltarDone = false; this.jossPaperBurned = false;
    this.carpPickedFromAltar = false; this.altarLayout = null; this.selectedWish = null;
    this.carpReleased = false;
    this.bagPackedHome = false;
    this.boatCleanupAccepted = false;
    this.riverCleaned = false;
    this.litterCleaned = 0;
    this.bambooSelected = false;
    this.bambooDelivered = false;
    this.cayNeuDecorCount = 0;
    this.cayNeuErected = false;
    this.calligraphyWord = null;
    this.shrineSwept = false;
    this.pinwheelQuestStarted = false;
    this.pinwheelPicked = false;
    this.pinwheelReturned = false;
    this.dadBambooMet = false;
    this.dadPondPhotoAsked = false;
    this.familyCalledForCayNeu = false;
    this.familyCayNeuPhotoDone = false;
    this.dadCayNeuPhotoDone = false;
    this.photos = [];
    this.printedPhotos = [];
    this.printedMomPhoto = false;
    this.momPhotoDataUrl = null;
    this.heardGrandpaStory = false;
  }

  /** Activates Day 23 gameplay mode and notifies quest/world observers. */
  activateDay23() {
    this.isDay23 = true;
    storyState.day = 23;
    storyState.chapter = 2;
    this.phase = "morning";
    this.emit();
  }

  /** Stores or updates a captured scenic WebGL photo by viewpoint id. */
  addPhoto(photoObj) {
    if (!photoObj) return false;
    const existing = this.photos.find((p) => p.id === photoObj.id);
    if (existing) Object.assign(existing, photoObj); else this.photos.push(photoObj);
    this.emit();
    return true;
  }

  /** Stores up to 3 printed/framed Day 23 snapshots for bedside cabinet showcase. */
  addPrintedPhoto(photoObj) {
    if (!photoObj) return false;
    this.printedMomPhoto = true;
    if (photoObj.dataUrl) this.momPhotoDataUrl = photoObj.dataUrl;
    const id = photoObj.id || `print-${this.printedPhotos.length + 1}`;
    const idx = this.printedPhotos.findIndex((p) => p.id === id);
    if (idx >= 0) Object.assign(this.printedPhotos[idx], photoObj);
    else if (this.printedPhotos.length < 3) this.printedPhotos.push({ ...photoObj, id });
    this.emit();
    return true;
  }

  /** Subscribes a listener invoked whenever Day 23 state changes. */
  onChange(fn) {
    this.listeners.add(fn);
  }

  /** Notifies all registered observers of state updates. */
  emit() {
    for (const fn of this.listeners) fn(this);
  }
}

export const day23State = new Day23StateService();
