import { useRef, useState } from "react";
import PropTypes from "prop-types";
import arrowLeft from "@/images/home/top-categories/arrow-left.svg";
import arrowRight from "@/images/home/top-categories/arrow-right.svg";
import defaultAvatar from "@/images/default-avatar.jpg";
import quotationOpen from "@/assets/icons/quotation-open.svg";
import quotationClose from "@/assets/icons/quotation-close.svg";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow } from "swiper/modules";
import "swiper/css";
// import arrowRightRed from "@/assets/icons/arrow-right-red.svg";
import TestimonialStars from "./Testimonials/TestimonialStars";
import { useI18n } from "@/Contexts/I18nContext";

export default function TestimonialList({ testimonials = [] }) {
    const [activeIndex, setActiveIndex] = useState(0);
    const swiperRef = useRef(null);
    const { t } = useI18n();
    const heading = t("home.clientTestimonials", "Client Testimonials");
    // const viewAllLabel = t("home.viewAll", "View All");
    const enableLoop = testimonials.length >= 5;

    const handlePrev = () => {
        if (swiperRef.current) {
            swiperRef.current.slidePrev();
            return;
        }
        setActiveIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
    };

    const handleNext = () => {
        if (swiperRef.current) {
            swiperRef.current.slideNext();
            return;
        }
        setActiveIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
    };

    const handleDotClick = (index) => {
        if (swiperRef.current) {
            swiperRef.current.slideToLoop(index);
            return;
        }
        setActiveIndex(index);
    };

    return (
        <section className="relative bg-[#F8F8F8]">
            <div className="mx-auto max-w-[1320px] py-5 px-0 md:px-6 lg:py-12">
                <div className="flex items-center justify-between px-6 md:px-0">
                    <p className="text-lg md:text-[32px] font-semibold text-[#1A1A1A]">{heading}</p>

                    <div className="hidden md:flex gap-3">
                        <button
                            onClick={handlePrev}
                            className="
                                group h-10 w-10 flex items-center justify-center
                                rounded-full bg-white border shadow
                                transition-all duration-300
                                hover:shadow-[0px_10px_20px_0px_#DB1A2114]
                                active:bg-[#DB1A21]
                                active:border-[#DB1A21]
                            "
                        >
                            <img
                                src={arrowLeft}
                                className="
                                    w-4 h-4
                                    group-active:brightness-0
                                    group-active:invert
                                "
                            />
                        </button>

                        <button
                            onClick={handleNext}
                            className="
                                group h-10 w-10 flex items-center justify-center
                                rounded-full bg-white border shadow
                                transition-all duration-300
                                hover:shadow-[0px_10px_20px_0px_#DB1A2114]
                                active:bg-[#DB1A21]
                                active:border-[#DB1A21]
                            "
                        >
                            <img
                                src={arrowRight}
                                className="
                                    w-4 h-4
                                    group-active:brightness-0
                                    group-active:invert
                                "
                            />
                        </button>
                    </div>

                    {/* <button className="md:hidden text-[#DB1A21] font-medium text-xs flex items-center gap-2">
                        {viewAllLabel}
                        <img src={arrowRightRed} alt="Arrow Right" className="h-3" />
                    </button> */}
                </div>

                <div>
                    <Swiper
                        modules={[EffectCoverflow]}
                        centeredSlides
                        grabCursor
                        loop={enableLoop}
                        speed={1700}
                        className="testimonial-swiper !pt-20 !pb-8"
                        breakpoints={{
                            0: {
                                slidesPerView: 1.3,
                                centeredSlides: true,
                                effect: "slide",
                                spaceBetween: 12,
                            },

                            768: {
                                slidesPerView: "auto",
                                effect: "coverflow",
                                centeredSlides: true,
                                spaceBetween: 24,
                                coverflowEffect: {
                                    rotate: 0,
                                    stretch: 0,
                                    depth: 0,
                                    modifier: 1,
                                    slideShadows: false,
                                },
                            },
                        }}
                        onSwiper={(swiper) => {
                            swiperRef.current = swiper;
                            setActiveIndex(swiper.realIndex);
                        }}
                        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
                    >
                        {testimonials.map((item, index) => {
                            const isCenter = index === activeIndex;

                            return (
                                <SwiperSlide key={`${item.name}-${index}`}>
                                    <article
                                        className={`
                                            testimonial-card
                                            relative rounded-lg bg-white
                                            flex flex-col items-center text-center
                                            px-8 pt-16 pb-6
                                            transition-opacity duration-500
                                            ${isCenter ? "min-h-[332px]" : "min-h-[260px]"}
                                            shadow-[0px_10px_20px_0px_#00000003]
                                            hover:shadow-[0px_10px_20px_0px_#DB1A2114]
                                        `}
                                    >
                                        <div
                                            className={`
                                                absolute left-1/2 -translate-x-1/2
                                                ${isCenter ? "-top-16" : "-top-12"}
                                            `}
                                        >
                                            <div
                                                className={`
                                                    rounded-full
                                                    p-[10px]
                                                    bg-[#F9F9F9]
                                                    flex items-center justify-center
                                                    ${isCenter ? "h-[98px] w-[98px] md:h-[118px] md:w-[118px]" : "h-[88px] w-[88px]"}
                                                `}
                                            >
                                                <img
                                                    src={item.image_url || defaultAvatar}
                                                    className={`
                                                        object-cover rounded-full
                                                        ${isCenter ? "h-[80px] w-[80px] md:h-[100px] md:w-[100px]" : "h-[70px] w-[70px]"}
                                                    `}
                                                />
                                            </div>
                                        </div>

                                        <p
                                            className={`font-medium mt-2 text-[#A8071A] ${isCenter ? "text-lg" : ""}`}
                                        >
                                            {item.name}
                                        </p>

                                        <div
                                            className={`flex justify-center mt-1 text-yellow-400 ${isCenter ? "text-[14px]" : "text-[11px] opacity-70"}`}
                                        >
                                            <TestimonialStars
                                                rating={item.rating}
                                                small={!isCenter}
                                            />
                                        </div>

                                        <p
                                            className={`
                                                mt-3 px-8 leading-relaxed text-center
                                                ${isCenter ? "text-sm md:text-base font-medium text-[#4D4D4D]" : "text-sm font-normal text-[#666666] opacity-80"}
                                            `}
                                        >
                                            <span className="inline items-baseline">
                                                <img
                                                    src={quotationOpen}
                                                    className={`
                                                        inline-block w-3 h-3 mr-1 mb-4 translate-y-[1px]
                                                        opacity-100
                                                    `}
                                                />

                                                <span className="inline">{item.content}</span>

                                                <img
                                                    src={quotationClose}
                                                    className={`
                                                        inline-block w-3 h-3 ml-1 mb-4 translate-y-[1px]
                                                        opacity-100
                                                    `}
                                                />
                                            </span>
                                        </p>
                                    </article>
                                </SwiperSlide>
                            );
                        })}
                    </Swiper>
                </div>

                <div className="flex justify-center mt-0 py-3 md:py-0 gap-2">
                    {testimonials.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => handleDotClick(i)}
                            className={`rounded-full transition-all duration-300 ${
                                i === activeIndex ? "bg-[#DB1A21] w-4 h-2" : "bg-[#FFCCC7] w-2 h-2"
                            }`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

TestimonialList.propTypes = {
    testimonials: PropTypes.arrayOf(
        PropTypes.shape({
            name: PropTypes.string,
            image_url: PropTypes.string,
            content: PropTypes.string,
            rating: PropTypes.number,
            language: PropTypes.string,
        })
    ),
};
