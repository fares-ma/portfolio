import { Fragment } from "react";

interface SplitTitleProps {
  text: string;
  /** Put on every letter, for GSAP to target. */
  charClassName: string;
}

/** Splits a title into letters to animate, keeping each word on one line. Screen readers get it whole. */
export default function SplitTitle({ text, charClassName }: SplitTitleProps) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, index) => (
          <Fragment key={index}>
            {index > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {word.split("").map((char, charIndex) => (
                <span key={charIndex} className={`${charClassName} inline-block`}>
                  {char}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}
