
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/_player/help")({
  head: () =>
    pageMeta(
      "Help",
      "Answers about battles, CBT practice, tournaments, ranks and your account."
    ),
  component: HelpPage,
});

const FAQ: { topic: string; items: [string, string][] }[] = [
  {
    topic: "Getting started",
    items: [
      [
        "What is Juvora?",
        "Juvora is a competitive academic gaming platform where students can challenge one another, practise CBT questions, climb rankings and participate in tournaments.",
      ],
      [
        "Who can use Juvora?",
        "Juvora is currently designed for FUTMINNA students. More institutions may be supported in the future.",
      ],
      [
        "How do I create an account?",
        "Select Sign Up, provide your required details and submit your registration for approval.",
      ],
      [
        "Why can't I play yet?",
        "Your account may still be awaiting admin approval or email verification. Check your inbox and spam folder.",
      ],
      [
        "How long does account approval take?",
        "Approval depends on the admin review process. Check your account status for updates.",
      ],
      [
        "Can I have multiple accounts?",
        "No. Each student should maintain one Juvora account.",
      ],
      [
        "Can I use Juvora on my phone?",
        "Yes. Juvora works on supported mobile browsers and can be installed as a Progressive Web App.",
      ],
      [
        "Do I need to download an app?",
        "No. You can access Juvora directly through your browser or install it on your device.",
      ],
      [
        "Is Juvora free?",
        "You can access available free features. Some optional features or purchases may require Juvora Coins.",
      ],
    ],
  },
  {
    topic: "Account and profile",
    items: [
      [
        "How do I change my username?",
        "Open your Profile or account settings and check the available editing options.",
      ],
      [
        "How do I change my password?",
        "Use the password management option on the login page or in your account settings.",
      ],
      [
        "What if I forget my password?",
        "Use the Forgot Password option to begin the password recovery process.",
      ],
      [
        "Can I change my course or department?",
        "Contact an administrator if your academic information needs correction.",
      ],
      [
        "Why is my account restricted?",
        "Your account may have a pending verification, approval or administrative issue. Contact support for clarification.",
      ],
      [
        "Can I delete my account?",
        "Contact an administrator for assistance with account deletion.",
      ],
      [
        "How do I change my theme?",
        "Open Settings and select your preferred appearance or theme.",
      ],
      [
        "Can I turn off sounds?",
        "Yes. Visit Settings to adjust your sound preferences.",
      ],
    ],
  },
  {
    topic: "Battles",
    items: [
      [
        "What are Juvora Battles?",
        "Battles are competitive academic challenges where players answer questions and compete for victory.",
      ],
      [
        "What game modes are available?",
        "Available modes include 1v1 battles, 2v2 duo rooms and Rush 50. Availability depends on the current platform configuration.",
      ],
      [
        "How does a 1v1 battle work?",
        "You compete against one opponent using the same question set. Your performance determines the winner.",
      ],
      [
        "How does 2v2 work?",
        "Two teams of two players compete against each other in a shared battle.",
      ],
      [
        "What is Rush 50?",
        "Rush 50 is a large multiplayer competition designed for up to 50 players.",
      ],
      [
        "How do I start a battle?",
        "Open Battle, choose your preferred mode and courses, then enter matchmaking or create a room.",
      ],
      [
        "Can I select multiple courses?",
        "Yes. Select multiple courses in the course picker or choose All Courses where available.",
      ],
      [
        "How are opponents selected?",
        "The matchmaking system searches for suitable opponents based on the available matchmaking rules.",
      ],
      [
        "Can I battle my friends?",
        "Yes. Add your friends and use the available invitation or private-room options.",
      ],
      [
        "Can I choose my opponent?",
        "You can challenge friends directly where friend challenges are supported. Random matchmaking selects opponents automatically.",
      ],
      [
        "How many questions are in a battle?",
        "The question count depends on the selected game mode and its configuration.",
      ],
      [
        "How much time do I have per question?",
        "Each question has a countdown timer determined by the game mode.",
      ],
      [
        "What happens if time runs out?",
        "The question is treated according to the battle's timeout rules, and the match continues where applicable.",
      ],
      [
        "Do faster answers give extra points?",
        "Some battle modes include speed bonuses for answering correctly within a shorter time.",
      ],
      [
        "Can I pause a battle?",
        "Competitive battles cannot normally be paused because all players share the same match timer.",
      ],
      [
        "What happens if I disconnect?",
        "You may reconnect and continue if the match's reconnection window is still available.",
      ],
      [
        "Can I leave a battle midway?",
        "You can leave, but abandoning a competitive match may affect your result and ranking.",
      ],
      [
        "How is the winner determined?",
        "The winner is determined by the battle's scoring rules, including correct answers and applicable bonuses.",
      ],
      [
        "Can a battle end in a draw?",
        "Depending on the game mode, tied scores may be resolved using the available tie-breaking rules.",
      ],
      [
        "Can I review my battle performance?",
        "Check your available battle history and results for performance information.",
      ],
    ],
  },
  {
    topic: "Friends and social features",
    items: [
      [
        "How do I add a friend?",
        "Visit the Friends section and search for the student you want to connect with.",
      ],
      [
        "How do I challenge a friend?",
        "Open your friend's profile or use the available challenge option to invite them.",
      ],
      [
        "Can I remove a friend?",
        "Use the available friend management options in the Friends section.",
      ],
      [
        "Can I see when my friends are online?",
        "Where supported, the Friends section displays player availability.",
      ],
      [
        "Can I invite someone to Juvora?",
        "Share the Juvora platform link with them so they can register.",
      ],
      [
        "Can I play with random people?",
        "Yes. Use matchmaking to find available opponents.",
      ],
    ],
  },
  {
    topic: "Entities and customization",
    items: [
      [
        "What are Juvora Entities?",
        "Entities are customizable visual identities that represent players on Juvora without relying on ordinary human profile pictures.",
      ],
      [
        "How do I get an Entity?",
        "Visit the Entity or appearance section to explore the available options.",
      ],
      [
        "Can I customize my Entity?",
        "Yes. Available customization options allow you to personalize your Entity's appearance.",
      ],
      [
        "What are Entity skins?",
        "Skins are visual modifications that change the appearance or style of an Entity.",
      ],
      [
        "Can I unlock more Entities?",
        "Additional Entities may be available through platform rewards, progression or the customization system.",
      ],
      [
        "Can I purchase skins?",
        "Where supported, selected cosmetic items can be purchased using Juvora Coins.",
      ],
      [
        "Do skins affect battle performance?",
        "No. Cosmetic customizations are designed for appearance and do not determine academic performance.",
      ],
      [
        "Can I change my active Entity?",
        "Use the Entity customization section to select your active appearance.",
      ],
    ],
  },
  {
    topic: "Ranks and rankings",
    items: [
      [
        "How does the ranking system work?",
        "Juvora uses Ranked Points (RP) to measure competitive performance and determine your division.",
      ],
      [
        "How do I get my first rank?",
        "Complete the required placement battles to establish your initial competitive rating.",
      ],
      [
        "What are placement battles?",
        "These are initial ranked matches used to determine your starting position.",
      ],
      [
        "What is RP?",
        "RP stands for Ranked Points. It increases or decreases based on your ranked battle performance.",
      ],
      [
        "Do I lose RP when I lose?",
        "Ranked losses may reduce your RP depending on the ranking rules.",
      ],
      [
        "What is a win streak?",
        "A win streak occurs when you win multiple battles consecutively.",
      ],
      [
        "Do win streaks give bonuses?",
        "Yes. Supported win streak mechanics can award additional RP for consecutive victories.",
      ],
      [
        "What are divisions?",
        "Divisions represent different levels of competitive progression on Juvora.",
      ],
      [
        "How do I climb the rankings?",
        "Win ranked battles consistently, earn RP and progress through the divisions.",
      ],
      [
        "What happens when a season ends?",
        "Seasonal rankings may reset or adjust according to the season's rules.",
      ],
      [
        "Where can I see the leaderboard?",
        "Open the Rankings section to view competitive standings.",
      ],
      [
        "Can I see my battle history?",
        "Visit your profile or battle history section where available.",
      ],
    ],
  },
  {
    topic: "CBT practice",
    items: [
      [
        "What is CBT practice?",
        "CBT Practice provides timed examinations that help students prepare for academic assessments.",
      ],
      [
        "How do I start a CBT?",
        "Open CBT Practice, select your desired course and begin an available examination.",
      ],
      [
        "Can I select a specific course?",
        "Yes. Browse or search for a course using its code or name.",
      ],
      [
        "I don't know a course code. What should I do?",
        "Use the course search. It supports searches using course names and codes.",
      ],
      [
        "Are CBT questions timed?",
        "Yes. Each examination has its own configured duration.",
      ],
      [
        "Can I retake an examination?",
        "Retakes depend on the availability and settings of the examination.",
      ],
      [
        "Can I pause a CBT?",
        "Timed examinations generally continue running once started.",
      ],
      [
        "What happens when the timer ends?",
        "The examination is submitted or closed according to its configured rules.",
      ],
      [
        "How is my CBT score calculated?",
        "Your score is calculated from your answers and the examination's marking configuration.",
      ],
      [
        "Can I see my results?",
        "Your completed examination results are available through the relevant results or history section.",
      ],
      [
        "Are CBT questions the same as battle questions?",
        "Not necessarily. CBT Practice and Battles are separate experiences with different objectives.",
      ],
      [
        "Can I practise multiple courses?",
        "Yes. You can select different courses and complete their available examinations.",
      ],
      [
        "Why can't I find my course?",
        "The course may not have been added to the platform yet. Contact an administrator.",
      ],
    ],
  },
  {
    topic: "Tournaments and events",
    items: [
      [
        "What are Juvora tournaments?",
        "Tournaments are organized academic competitions where players compete through structured matches.",
      ],
      [
        "How do I join a tournament?",
        "Open Cups, select an available tournament and register before registration closes.",
      ],
      [
        "Are tournaments free?",
        "Tournament entry requirements depend on the individual tournament.",
      ],
      [
        "Can I join after registration closes?",
        "No. You generally need to register before the specified deadline.",
      ],
      [
        "How do tournament fixtures work?",
        "Fixtures are generated according to the tournament format and displayed to registered participants.",
      ],
      [
        "What is a group stage?",
        "The group stage divides participants into groups where they compete to qualify for the next round.",
      ],
      [
        "What is a knockout stage?",
        "In a knockout stage, losing a match may eliminate a participant or team from the competition.",
      ],
      [
        "Can I compete as a team?",
        "Yes. Team tournaments may support multiple players competing together.",
      ],
      [
        "How do I create an event?",
        "Event creation is subject to administrative verification and approval.",
      ],
      [
        "What is Event Mode?",
        "Event Mode provides a dedicated space for organized competitions and special Juvora activities.",
      ],
      [
        "How do I find upcoming events?",
        "Visit the Events section to explore available and upcoming activities.",
      ],
      [
        "Can I participate in multiple tournaments?",
        "You can join multiple tournaments where their registration rules and schedules permit.",
      ],
    ],
  },
  {
    topic: "Rewards and Juvora Coins",
    items: [
      [
        "What are Juvora Coins?",
        "Juvora Coins are the platform's virtual currency used for supported cosmetic purchases and other features.",
      ],
      [
        "How do I earn Juvora Coins?",
        "Available earning methods may include purchases, daily rewards, referrals and special platform activities.",
      ],
      [
        "What can I buy with Juvora Coins?",
        "You can use them for supported cosmetic items, Entity skins and other eligible store items.",
      ],
      [
        "Are Juvora Coins the same as RP?",
        "No. RP measures competitive ranking, while Juvora Coins are a virtual currency.",
      ],
      [
        "Can I transfer Coins to another player?",
        "Coin transfers depend on the platform's enabled features and policies.",
      ],
      [
        "What happens if my purchase fails?",
        "Check your transaction status before attempting another purchase. Contact an administrator if the issue persists.",
      ],
      [
        "Do rewards expire?",
        "Some rewards may have expiration conditions. Check their individual descriptions.",
      ],
      [
        "How do daily rewards work?",
        "Daily rewards encourage regular participation and may become available after the required daily activity.",
      ],
    ],
  },
  {
    topic: "Troubleshooting",
    items: [
      [
        "The app is not loading. What should I do?",
        "Check your internet connection, refresh the page and try opening Juvora again.",
      ],
      [
        "The app says a request failed.",
        "Wait briefly and retry. If the issue continues, contact an administrator.",
      ],
      [
        "My battle is stuck loading.",
        "Check your connection and wait briefly. Reopen the match if necessary.",
      ],
      [
        "My battle result did not count.",
        "Reopen Juvora and check your battle history. Contact an administrator if the result remains missing.",
      ],
      [
        "Why can't I enter matchmaking?",
        "Check your connection, account status and the availability of the selected game mode.",
      ],
      [
        "Why can't I join a private room?",
        "Check that the room code is correct and that the room is still active.",
      ],
      [
        "Why is my microphone not working?",
        "Check your browser's microphone permissions and your device's audio settings.",
      ],
      [
        "Why is there no sound?",
        "Check your device volume and Juvora's sound settings.",
      ],
      [
        "My RP did not update.",
        "Refresh your rankings or profile and allow time for the latest battle result to synchronize.",
      ],
      [
        "My Coins balance looks incorrect.",
        "Refresh your account and check your transaction or reward history. Contact an administrator if the issue remains.",
      ],
      [
        "Why does Juvora look different on my phone?",
        "The interface may adjust to your screen size and device capabilities.",
      ],
      [
        "How do I report a bug?",
        "Contact the Juvora support team or an administrator and describe the problem.",
      ],
      [
        "How do I contact support?",
        "Use the available support or contact options provided on the Juvora platform.",
      ],
    ],
  },
];

function HelpPage() {
  const [q, setQ] = useState("");

  const groups = useMemo(() => {
    const t = q.trim().toLowerCase();

    if (!t) return FAQ;

    return FAQ.map((g) => ({
      ...g,
      items: g.items.filter(([question, answer]) =>
        (question + " " + answer).toLowerCase().includes(t)
      ),
    })).filter((g) => g.items.length > 0);
  }, [q]);

  const totalQuestions = FAQ.reduce(
    (total, group) => total + group.items.length,
    0
  );

  return (
    <div className="space-y-5">
      <section className="surface-card space-y-3 p-5">
        <h1 className="font-display text-2xl font-extrabold">
          Help centre
        </h1>

        <p className="text-muted-foreground text-sm">
          Find quick answers about playing, ranks, tournaments and your
          account.
        </p>

        <div className="relative">
          <Search className="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />

          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search help..."
            className="pl-9"
          />
        </div>

        <p className="text-muted-foreground text-xs">
          {q.trim()
            ? `${groups.reduce(
                (total, group) => total + group.items.length,
                0
              )} matching answers`
            : `${totalQuestions} questions across ${FAQ.length} categories`}
        </p>
      </section>

      {groups.length === 0 && (
        <div className="surface-card p-8 text-center space-y-2">
          <Search className="mx-auto h-8 w-8 text-muted-foreground" />

          <h2 className="font-semibold">No answers found</h2>

          <p className="text-muted-foreground text-sm">
            No answers match "{q}". Try another search term.
          </p>

          <button
            onClick={() => setQ("")}
            className="text-sm font-semibold text-primary"
          >
            Clear search
          </button>
        </div>
      )}

      {groups.map((g) => (
        <section key={g.topic} className="surface-card p-5">
          <h2 className="mb-2 font-display text-lg font-bold">
            {g.topic}
          </h2>

          <Accordion type="multiple">
            {g.items.map(([question, answer]) => (
              <AccordionItem key={question} value={question}>
                <AccordionTrigger className="text-left">
                  {question}
                </AccordionTrigger>

                <AccordionContent className="text-muted-foreground">
                  {answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      ))}

      <section className="surface-card p-5 text-center space-y-2">
        <h2 className="font-display font-bold text-lg">
          Still need help?
        </h2>

        <p className="text-muted-foreground text-sm">
          Couldn't find what you were looking for? Reach out to the
          Juvora support team or contact an administrator.
        </p>
      </section>
    </div>
  );
}
