import React, { useRef } from "react";
import { useScroll, useTransform, motion, type MotionValue } from "framer-motion";

export function ContainerScroll({
  titleComponent,
  children,
  background,
}: {
  titleComponent: string | React.ReactNode;
  children: React.ReactNode;
  background?: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
  });
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  const scaleDimensions = () => {
    return isMobile ? [0.7, 0.9] : [1.05, 1];
  };

  const rotate = useTransform(scrollYProgress, [0, 1], [20, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], scaleDimensions());
  const translate = useTransform(scrollYProgress, [0, 1], [0, -100]);

  return (
    <div
      className="relative flex h-[75rem] items-center justify-center p-2 md:h-[100rem] md:p-16"
      ref={containerRef}
    >
      <div
        className="relative z-10 w-full py-8 md:py-32"
        style={{
          perspective: "1000px",
        }}
      >
        <ScrollHeader translate={translate} titleComponent={titleComponent} />
        <ScrollCard rotate={rotate} translate={translate} scale={scale}>
          {children}
        </ScrollCard>
      </div>

      {background && (
        <div className="pointer-events-none absolute left-1/2 top-0 z-0 h-full w-screen -translate-x-1/2">
          {background}
        </div>
      )}
    </div>
  );
}

function ScrollHeader({
  translate,
  titleComponent,
}: {
  translate: MotionValue<number>;
  titleComponent: string | React.ReactNode;
}) {
  return (
    <motion.div
      style={{
        translateY: translate,
      }}
      className="mx-auto max-w-6xl text-center"
    >
      {titleComponent}
    </motion.div>
  );
}

function ScrollCard({
  rotate,
  scale,
  children,
}: {
  rotate: MotionValue<number>;
  scale: MotionValue<number>;
  translate: MotionValue<number>;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      style={{
        rotateX: rotate,
        scale,
        boxShadow:
          "0 0 #00000018, 0 9px 20px #0000001a, 0 37px 37px #0000001f, 0 84px 50px #00000018",
      }}
      className="mx-auto -mt-12 min-h-[58rem] w-full max-w-6xl rounded-[30px] border border-[#444444] bg-[#3a3a3a] p-2 shadow-2xl md:min-h-[78rem] md:p-6"
    >
      <div className="h-full min-h-[56rem] w-full overflow-y-auto rounded-2xl bg-background md:min-h-[76rem] md:rounded-2xl md:p-4">
        {children}
      </div>
    </motion.div>
  );
}
