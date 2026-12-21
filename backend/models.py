from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    DECIMAL,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
    TIMESTAMP,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.mysql import TINYINT
from sqlalchemy.orm import relationship
from database import Base


class Wilaya(Base):
    __tablename__ = "wilayas"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    # 1. Fixed: VARCHAR(10) to match SQL
    code = Column(String(10), unique=True, nullable=False, index=True)
    name_ar = Column(String(100), nullable=False)
    name_en = Column(String(100), nullable=False)
    name_fr = Column(String(100), nullable=False)

    marine_zones = relationship(
        "MarineZone", back_populates="wilaya", cascade="all, delete-orphan"
    )


class MarineZone(Base):
    __tablename__ = "marine_zones"
    __table_args__ = (
        UniqueConstraint("wilaya_id", "name", name="uq_wilaya_zone_name"),
    )

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(150), nullable=False)
    # 2. Fixed: matched SQL enum values (rocky + open_sea)
    zone_type = Column(
        Enum("port", "beach", "rocky", "open_sea", "bay", name="zone_type_enum"),
        nullable=False,
    )
    latitude = Column(DECIMAL(10, 7), nullable=False)
    longitude = Column(DECIMAL(10, 7), nullable=False)
    # 3. Fixed: ON DELETE CASCADE to match SQL
    wilaya_id = Column(
        Integer,
        ForeignKey("wilayas.id", ondelete="CASCADE", onupdate="CASCADE"),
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
    # 4. Fixed: added missing columns from SQL
    description = Column(Text, nullable=True)
    best_season = Column(String(100), nullable=True)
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
    # 5. Fixed: added 'all_day' to match SQL
    best_time_of_day = Column(
        Enum(
            "morning",
            "afternoon",
            "evening",
            "night",
            "all_day",
            name="best_time_enum",
        ),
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
    # 6. Fixed: matched SQL types & NOT NULL constraints
    temp = Column(DECIMAL(4, 1), nullable=False)
    wind_speed = Column(DECIMAL(5, 2), nullable=False)
    wave_height = Column(DECIMAL(4, 2), nullable=False)
    sea_state = Column(String(50), nullable=False)
    fishing_score = Column(TINYINT(unsigned=True), nullable=False)
    updated_at = Column(
        TIMESTAMP,
        nullable=False,
        server_default=func.current_timestamp(),
        onupdate=func.current_timestamp(),
    )

    zone = relationship("MarineZone", back_populates="weather_cache")