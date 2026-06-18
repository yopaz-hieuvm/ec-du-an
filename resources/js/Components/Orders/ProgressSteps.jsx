import { isValidElement } from "react";

const STYLES = {
    sectionClass: "mt-5 overflow-hidden",
    outerClass: "flex flex-col items-center gap-6 md:flex-row md:items-start md:justify-center",
    trackWrapperClass: "relative flex w-full flex-1 items-center justify-center overflow-hidden",
    trackInnerWrapperClass: "relative mx-auto w-full max-w-full lg:w-[777px]",
    stepsContainerClass: "relative z-10 flex w-full items-start",
    stepWrapperClass:
        "relative flex w-[72px] shrink-0 flex-col items-center text-center sm:w-[120px]",
    outerCircleClass: "absolute inset-0 rounded-full border-2 transition",
    innerWrapperClass: "rounded-full bg-white p-1 sm:p-1",
    circleClass:
        "relative flex h-6 w-6 items-center justify-center rounded-full border-2 p-1 transition sm:h-[38px] sm:w-[38px] sm:border-4",
    iconClass: "h-[12px] sm:h-[18px]",
    iconWrapperClass: "flex items-center justify-center",
    labelClass: () =>
        "mt-2 w-full text-[10px] font-medium uppercase leading-tight text-[#1A1A1A] sm:mt-3 sm:text-base sm:whitespace-nowrap",
    dateClass:
        "mt-1 w-full text-[10px] font-normal leading-tight text-[#666666] sm:text-xs sm:whitespace-nowrap",
    showDateWhenCompletedOnly: false,
    inactiveColor: "#CCCCCC",
    inactiveOuterOpacity: 0.5,
    connectorClass:
        "-ml-[20px] -mr-[20px] mt-4 h-[2px] min-w-[12px] flex-1 sm:-ml-[37px] sm:-mr-[37px] sm:mt-6 sm:h-[4px] sm:min-w-0",
    edgeLineClass: "hidden sm:flex mt-4 h-[2px] w-[35px] sm:mt-6 sm:h-[4px] sm:w-[81px]",
    edgeLeftOffsetClass: "-mr-[20px] sm:-mr-[37px]",
    edgeRightOffsetClass: "-ml-[20px] sm:-ml-[37px]",
    alignFirstLast: true,
};

const renderIcon = (step, styles) => {
    if (isValidElement(step.icon)) {
        return step.icon;
    }

    const src = typeof step.icon === "string" ? step.icon : step.icon?.src;
    if (!src) {
        return null;
    }

    const className = step.icon?.className ?? styles.iconClass;
    const alt = step.label ?? "";

    return <img src={src} alt={alt} className={className} />;
};

const StepIndicator = ({ step, completed, styles, alignClass }) => {
    const resolvedColor = completed ? step.color : styles.inactiveColor;
    const dateLabel = step.dateLabel ?? "";
    const showDate = Boolean(dateLabel) && (!styles.showDateWhenCompletedOnly || completed);

    return (
        <div className={`${styles.stepWrapperClass} ${alignClass}`}>
            <div className="relative z-10 flex items-center justify-center">
                <div
                    className={styles.outerCircleClass}
                    style={{
                        borderColor: resolvedColor,
                        opacity: completed ? 1 : styles.inactiveOuterOpacity,
                    }}
                />
                <div className={styles.innerWrapperClass}>
                    <div
                        className={styles.circleClass}
                        style={{
                            borderColor: resolvedColor,
                            backgroundColor: resolvedColor,
                        }}
                    >
                        <span
                            className={styles.iconWrapperClass}
                            style={{
                                filter: completed ? "none" : "grayscale(1)",
                            }}
                        >
                            {renderIcon(step, styles)}
                        </span>
                    </div>
                </div>
            </div>

            <p className={styles.labelClass(completed)}>{step.label}</p>
            {showDate ? <p className={styles.dateClass}>{dateLabel}</p> : null}
        </div>
    );
};

const StepConnector = ({ active, fromColor, toColor, styles }) => (
    <div
        className={styles.connectorClass}
        style={{
            background: active ? `linear-gradient(to right, ${fromColor}, ${toColor})` : "#E6E6E6",
        }}
    />
);

const StepEdgeLine = ({ active, color, align, styles }) => {
    const alignOffsetClass =
        align === "left" ? styles.edgeLeftOffsetClass : styles.edgeRightOffsetClass;
    return (
        <div
            className={`${styles.edgeLineClass} ${alignOffsetClass}`}
            style={{ background: active ? color : "#E6E6E6" }}
        />
    );
};

export default function ProgressSteps({ steps = [], activeIndex = -1 }) {
    const styles = STYLES;
    const content = (
        <div className={styles.stepsContainerClass}>
            <StepEdgeLine
                active={activeIndex >= 0}
                color={steps[0]?.color}
                align="left"
                styles={styles}
            />
            {steps.flatMap((step, index) => {
                const next = steps[index + 1];
                const isConnectorActive = activeIndex >= index + 1;
                const completed = activeIndex >= index;

                const elements = [
                    <StepIndicator
                        key={`${step.key}-step`}
                        step={step}
                        completed={completed}
                        styles={styles}
                        alignClass={"text-center"}
                    />,
                ];

                if (next) {
                    elements.push(
                        <StepConnector
                            key={`${step.key}-connector`}
                            active={isConnectorActive}
                            fromColor={step.color}
                            toColor={next.color}
                            styles={styles}
                        />
                    );
                }

                return elements;
            })}
            <StepEdgeLine
                active={activeIndex >= steps.length - 1}
                color={steps[steps.length - 1]?.color}
                align="right"
                styles={styles}
            />
        </div>
    );

    return (
        <section className={styles.sectionClass}>
            <div className={styles.outerClass}>
                <div className={styles.trackWrapperClass}>
                    {styles.trackInnerWrapperClass ? (
                        <div className={styles.trackInnerWrapperClass}>{content}</div>
                    ) : (
                        content
                    )}
                </div>
            </div>
        </section>
    );
}
