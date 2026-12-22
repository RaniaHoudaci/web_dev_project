from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    DECIMAL,
    Enum,
    ForeignKey,
    Integer,
    String,
    TIMESTAMP,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import relationship
from database import Base


class Wilaya(Base):
    __tablename__ = "wilayas"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    code = Column(String(5), unique=True, nullable=False, index=True)
    name_ar = Column(String(100), nullable=False)
    name_en = Column(String(100), nullable=False)
    name_fr = Column(String(100), nullable=False)

    marine_zones = relationship("MarineZone", back_populates="wilaya")


class MarineZone(Base):
    __tablename__ = "marine_zones"
    __table_args__ = (
        UniqueConstraint("wilaya_id", "name", name="uq_wilaya_zone_name"),
    )

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(150), nullable=False)
    zone_type = Column(
        Enum("beach", "port", "rocky", "open_sea","bay", name="zone_type_enum"),
        nullable=False,
    )
    latitude = Column(DECIMAL(10, 7), nullable=False)
    longitude = Column(DECIMAL(10, 7), nullable=False)
    wilaya_id = Column(
        Integer,
        ForeignKey("wilayas.id", ondelete="RESTRICT", onupdate="CASCADE"),
        nullable=False,
    )

    wilaya = relationship("Wilaya", back_populates="marine_zones")
    zone_fish = relationship(
        "ZoneFish", back_populates="zone", cascade="all, delete-orphan"
    )
    weather_cache = relationship(
        "WeatherCache",
        back_populates="zone",
        uselist=False,
        cascade="all, delete-orphan",
    )


class FishSpecies(Base):
    __tablename__ = "fish_species"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name_ar = Column(String(100), nullable=False)
    name_en = Column(String(100), nullable=False)
    name_fr = Column(String(100), nullable=False)
    is_protected = Column(Boolean, nullable=False, default=False)
    image_url = Column(String(255), nullable=True)

    zone_fish = relationship(
        "ZoneFish", back_populates="fish", cascade="all, delete-orphan"
    )


class ZoneFish(Base):
    __tablename__ = "zone_fish"

    zone_id = Column(
        Integer,
        ForeignKey("marine_zones.id", ondelete="CASCADE", onupdate="CASCADE"),
        primary_key=True,
    )
    fish_id = Column(
        Integer,
        ForeignKey("fish_species.id", ondelete="CASCADE", onupdate="CASCADE"),
        primary_key=True,
    )
    abundance_level = Column(
        Enum("high", "medium", "low", name="abundance_level_enum"),
        nullable=False,
        default="medium",
    )
    best_time_of_day = Column(
        Enum("morning", "afternoon", "evening", "night", name="best_time_enum"),
        nullable=False,
        default="morning",
    )

    zone = relationship("MarineZone", back_populates="zone_fish")
    fish = relationship("FishSpecies", back_populates="zone_fish")


class WeatherCache(Base):
    __tablename__ = "weather_cache"
    __table_args__ = (
        CheckConstraint(
            "fishing_score BETWEEN 0 AND 100", name="chk_fishing_score_range"
        ),
    )

    zone_id = Column(
        Integer,
        ForeignKey("marine_zones.id", ondelete="CASCADE", onupdate="CASCADE"),
        primary_key=True,
    )
    temp = Column(DECIMAL(5, 2), nullable=True)
    wind_speed = Column(DECIMAL(5, 2), nullable=True)
    wave_height = Column(DECIMAL(4, 2), nullable=True)
    sea_state = Column(String(50), nullable=True)
    fishing_score = Column(Integer, nullable=True)
    updated_at = Column(
        TIMESTAMP,
        nullable=False,
        server_default=func.current_timestamp(),
        onupdate=func.current_timestamp(),
    )

    zone = relationship("MarineZone", back_populates="weather_cache")