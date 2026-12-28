import type { Article } from '../article'
import { gcnHistory, icecubeMission, lvkMission } from '../sources'

export const fromDetectorToMap: Article = {
  slug: 'from-detector-to-map',
  title: 'From detector to map',
  teaser: 'How a signal from space becomes a point on this website within seconds.',
  short: [
    'Observatories send automatic messages, called notices, as soon as their computers find something interesting. NASA collects these messages and passes them on through its General Coordinates Network, GCN. Telescopes and astronomers all over the world listen, so that they can look in the right direction before the event fades. [gcn-about]',
    'Skyburst is one of these listeners. It translates the notices of the different observatories into a common form, puts together everything that belongs to the same event and draws the result on the map.',
  ],
  detailed: [
    {
      heading: 'Born from a broken tape recorder',
      paragraphs: [
        "In 1992 the tape recorder of NASA's Compton Gamma Ray Observatory failed. From then on, the satellite had to send its data to the ground continuously. Scott Barthelmy saw the opportunity: if the data arrives immediately, bursts can be announced immediately. His system, BACODINE, started in 1993 and informed astronomers by phone, e-mail, internet and even pager. [gcn-history]",
        'In 1999 it steered a robotic telescope to a burst 22 seconds after it had begun, and for the first time visible light was seen while a burst was still going on. Over the years neutrinos and gravitational waves joined the gamma rays. In 2022 the network was rebuilt on Apache Kafka, a technology that many companies use to pass on messages reliably. [gcn-history]',
      ],
    },
    {
      heading: 'Why a notice is not the last word',
      paragraphs: [
        'The first notice is written by software and values speed over precision. For gravitational waves it usually follows one to ten minutes after the event, and an improved position checked by people hours later. If the signal turns out not to come from space, the notice is retracted. [lvk-gcn] IceCube also sends a quick notice first and a more careful one later. [icecube-gcn] Astronomers accept that some alarms are false, because waiting for certainty would mean missing the event.',
      ],
    },
    {
      heading: 'What Skyburst does with it',
      paragraphs: [
        'Every observatory writes its notices a little differently. One gives the uncertainty as a circle, another as an ellipse or a rectangle, and some leave the position out. Skyburst translates them into one format, but also keeps each original, which you can open from the event details.',
        'It then rebuilds the event from all its notices, looks for events of other observatories that agree in time and place, and tells your browser that something has changed. In our tests the way from receiving a notice to storing it usually took well under a second.',
      ],
    },
  ],
  inSkyburst:
    'If events are marked “Simulated”, Skyburst is currently not connected to NASA. It then plays invented notices that use the same formats and take the same route through the system.',
  accessed: '26 December 2026',
  sources: {
    'gcn-about': {
      authors: 'NASA General Coordinates Network',
      title: 'About GCN',
      publisher: 'NASA Goddard Space Flight Center',
      url: 'https://gcn.nasa.gov/docs/about',
    },
    'gcn-history': gcnHistory,
    'lvk-gcn': lvkMission,
    'icecube-gcn': icecubeMission,
  },
}
