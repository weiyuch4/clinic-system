from datetime import date
from typing import Literal, Optional
from pydantic import BaseModel, Field

MsptStage = Literal["收案", "追1", "追2", "追3", "年度追蹤"]


class Patient(BaseModel):
    chart_number: str  # 身份證
    name: str          # 姓名
    birth_date: date   # 出生日期


class FollowupEntry(BaseModel):
    patient: Patient
    disease_name: str = ""
    due_date: date
    days_overdue: int
    category: Literal["慢簽", "代謝症候群", "B肝", "慢性腎臟病", "處方"]
    mspt_stage: MsptStage | None = None      # MSPT entries only — the NEXT stage due
    needs_blood_test: bool | None = None     # MSPT entries only — True = patient must come back for blood draw
    blood_draw_date: str | None = None      # MSPT entries only — ISO date of usable blood test (to record on NHI submission)
    last_stage: str | None = None            # stage completed at last_visit_date (str to support hep values)
    chronic_stage: str | None = None         # 慢簽 only — next prescription type: 'IC01', 'IC02', or 'IC03'
    contact_reason: str | None = None        # e.g. "需回診+抽血" or "需抽血"
    call_required: bool = False              # True when re-surfaced after 7 days
    line_unlinked: bool = False              # True if a LINE send was attempted but this patient hasn't linked LINE to Alleypin
    alleypin_not_found: bool = False         # True if a LINE send was attempted but this patient isn't in Alleypin's system at all
    recently_sent_days_ago: int | None = None  # set if the applicable LINE template was already sent within RECENT_SEND_THRESHOLD_DAYS
    last_visit_date: date | None = None      # date of most recent relevant visit
    contacted_at: date | None = None         # set only on already-contacted entries
    contacted_time: str | None = None        # HH:MM when contact was recorded
    nurse: str = ""                          # who recorded this action (print history only)
    phone: str = ""                          # from PATDB's TEL field (landline)
    mobile: str = ""                         # from VFP6_P TYPE=P1 (手機)
    manual: bool = False                     # True for manually-moved hep entries (hep_manual_returned)
    dnc_note: str = ""                       # set on do_not_contact entries — what the patient asked for


class MsptSubmittableEntry(BaseModel):
    patient: Patient
    mspt_stage: MsptStage                    # always 追1, 追2, or 追3
    blood_report_date: date                  # date of eligible 抽血報告
    days_since_last_stage: int
    used_blood: bool = False                 # nurse checked "used blood test" in VPN confirm
    submitted_at: date | None = None         # date nurse clicked 已登VPN
    nurse: str = ''                          # who clicked 已登VPN (sent by the page, kept for 後台)


class MsptWaitingEntry(BaseModel):
    patient: Patient
    mspt_stage: MsptStage
    blood_draw_date: date


class ExcludedEntry(BaseModel):
    patient: Patient
    category: Literal["慢簽", "代謝症候群", "B肝", "慢性腎臟病"]
    mspt_stage: MsptStage | None = None
    due_date: date | None = None
    last_visit_date: date | None = None
    last_stage: str | None = None
    reason: str
    note: str = ""
    excluded_at: date
    auto: bool = False  # True = auto-generated from long-inactive called entry
    nurse: str = ""


class ManualPickupEntry(BaseModel):
    chart_number: str
    name: str
    birth_date: date
    pickup_date: date
    ps_days: int
    next_due: date
    nurse: str = ""


class OnHoldEntry(BaseModel):
    hold_id: int
    patient: Patient | None = None             # None for manual entries
    category: Literal["慢簽", "代謝症候群", "B肝", "慢性腎臟病", "處方"] | None = None
    due_date: date | None = None
    days_overdue: int | None = None
    mspt_stage: MsptStage | None = None
    last_stage: str | None = None
    last_visit_date: date | None = None
    disease_name: str | None = None
    note: str
    held_at: date
    nurse: str = ""
    phone: str = ""
    mobile: str = ""
    is_manual: bool = False
    manual_name: str = ""                      # display name for manual entries


class MsptManualEntry(BaseModel):
    chart_number: str
    name: str
    birth_date: date
    mspt_stage: MsptStage
    completed_date: date
    nurse: str = ""
    marked_at: date


class DailyReport(BaseModel):
    report_date: date
    chronic_prescriptions: list[FollowupEntry]
    mspt_followups: list[FollowupEntry]
    mspt_inactive: list[FollowupEntry] = []   # need 收案 restart but no clinic visit in >1 year
    mspt_upcoming: list[FollowupEntry] = []   # MSPT patients whose next stage is not yet due
    mspt_submittable: list[MsptSubmittableEntry]
    mspt_waiting: list[MsptWaitingEntry]
    hep_followups: list[FollowupEntry] = []   # B/C hepatitis patients overdue for 161-day follow-up
    hep_inactive: list[FollowupEntry] = []    # 結案/再收案 — internal handoff field; merged into
                                               # hep_followups in main.py before reaching the client
    hep_upcoming: list[FollowupEntry] = []    # B肝 patients whose next follow-up is not yet due
    hep_returned: list[FollowupEntry] = []    # hepatitis patients who recently visited, pending VPN entry
    # Populated from contacts.db, not IC data
    contacted: list[FollowupEntry] = []
    called: list[FollowupEntry] = []
    submitted: list[MsptSubmittableEntry] = []
    excluded: list[ExcludedEntry] = []
    mspt_completed: list[FollowupEntry] = []
    mspt_checkedin: list[FollowupEntry] = []
    chronic_manual_pickups: list[ManualPickupEntry] = []
    on_hold: list[OnHoldEntry] = []
    mspt_manual: list[MsptManualEntry] = []
    hep_returned_completed: list[FollowupEntry] = []  # archived 完成B肝 (VPN entered) records
    ckd_followups: list[FollowupEntry] = []
    ckd_inactive: list[FollowupEntry] = []
    ckd_upcoming: list[FollowupEntry] = []   # CKD patients whose next stage is not yet due
    do_not_contact: list[FollowupEntry] = []  # due patients held back because they asked not to be contacted


class NurseEntryRequest(BaseModel):
    entry: FollowupEntry
    nurse: str = ""


class ManualPickupRequest(BaseModel):
    entry: FollowupEntry
    pickup_date: date
    ps_days: int
    nurse: str = ""


class ChartNumberRequest(BaseModel):
    chart_number: str


class LineUnlinkedRequest(BaseModel):
    chart_number: str
    name: str
    nurse: str = ""


class ContactRequest(BaseModel):
    chart_number: str
    category: Literal["慢簽", "代謝症候群", "B肝", "慢性腎臟病", "處方"]
    due_date: date


class ExcludeRequest(BaseModel):
    entry: FollowupEntry
    reason: str
    note: str = ""
    nurse: str = ""


class UnexcludeRequest(BaseModel):
    chart_number: str
    category: Literal["慢簽", "代謝症候群", "B肝", "慢性腎臟病"]


class UpdateExclusionReasonRequest(BaseModel):
    chart_number: str
    category: Literal["慢簽", "代謝症候群", "B肝", "慢性腎臟病"]
    reason: str
    note: str = ""
    nurse: str = ""
    name: str = ""
    birth_date: date | None = None


class MsptCompleteRequest(BaseModel):
    chart_number: str
    mspt_stage: MsptStage
    due_date: date


class HepReturnedCompleteRequest(BaseModel):
    chart_number: str
    last_visit_date: date


class HepReintakeRequest(BaseModel):
    chart_number: str
    category: str = 'B肝'
    name: str = ''
    nurse: str = ''


class HepManualReturnedRequest(BaseModel):
    chart_number: str
    category: str = 'B肝'
    nurse: str = ''


class CkdManualInactiveRequest(BaseModel):
    chart_number: str
    nurse: str = ''


class SendLineNotificationsRequest(BaseModel):
    category: Literal["慢簽", "代謝症候群", "B肝", "慢性腎臟病"]
    nurse: str = ""
    dry_run: bool = False
    chart_numbers: list[str] | None = None  # restrict to specific patients (e.g. for a test send)
    limit: int | None = None  # cap to the first N patients in the pending list, e.g. for a small test batch


class UndoLineNotificationRequest(BaseModel):
    nurse: str = ""
    dry_run: bool = False


class ClinicContactRequest(BaseModel):
    name: str
    category: str = ""
    phone: str = ""
    note: str = ""
    nurse: str = ""


class SubmitRequest(BaseModel):
    chart_number: str
    mspt_stage: MsptStage
    # True: undo only the 已登VPN step (back to 待登VPN). False: undo the whole completion.
    keep_completion: bool = False


class OnHoldRequest(BaseModel):
    entry: FollowupEntry
    note: str
    nurse: str = ""


class ManualOnHoldRequest(BaseModel):
    name: str
    note: str
    nurse: str = ""
    category: Literal["慢簽", "代謝症候群", "B肝", "慢性腎臟病"] | None = None


class OnHoldRemoveRequest(BaseModel):
    hold_id: int


class MsptManualRequest(BaseModel):
    entry: FollowupEntry
    mspt_stage: MsptStage
    completed_date: date
    nurse: str = ""


class MsptManualRemoveRequest(BaseModel):
    chart_number: str


ShiftSlot = Literal["早診", "午診", "晚診"]


class ShiftEntry(BaseModel):
    nurse: str
    shift_date: date
    slot: ShiftSlot
    start_time: str | None = None  # 'HH:MM', None clears that slot
    end_time: str | None = None
    clean_start: str | None = None  # optional cleaning-duty sub-range within start_time/end_time
    clean_end: str | None = None
    leave: str | None = None        # '病假' when the nurse is off sick; times stay as scheduled


class ShiftLeaveRequest(BaseModel):
    nurse: str
    shift_date: date
    slots: list[ShiftSlot]
    leave: Literal['病假'] | None = None   # None clears the mark


class ShiftPreset(BaseModel):
    start: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")   # 'HH:MM'
    end: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    name: str = Field(default="", max_length=10)               # optional label, e.g. 短早


class ShiftPresetsRequest(BaseModel):
    """The clinic's 常用班別, per 診. Saved whole: the list replaces what was there."""
    presets: dict[ShiftSlot, list[ShiftPreset]]


class CopyWeekRequest(BaseModel):
    from_week_start: date
    to_week_start: date


class NurseNameRequest(BaseModel):
    name: str


class PublishWeekRequest(BaseModel):
    week_start: date


class BulletinNoteRequest(BaseModel):
    nurse: str = ""
    content: str


class ContactPrefsRequest(BaseModel):
    name: str = ""
    block_all: bool = False
    scopes: list[str] = []
    note: str = ""
    nurse: str = ""


class SalaryRecordRequest(BaseModel):
    nurse: str
    month: str          # 'YYYY-MM'
    attendance: int     # 0 or 2000
    performance: int
    sat_pay: int
    float_bonus: int
    ot_pay: int
    total: int
    ot_entries: str     # JSON array of {date, start, end}
    sick_days: float = 0   # 0.5 = half a day


class BloodDismissRequest(BaseModel):
    nat_id: str
    draw_date: str      # 'YYYY-MM-DD'
    name: str
    reason: str


class BloodNotifiedRequest(BaseModel):
    nat_id: str
    draw_date: str      # 'YYYY-MM-DD'
    nurse: str = ""


class BloodPhysicalRequest(BaseModel):
    nat_id: str
    draw_date: str      # 'YYYY-MM-DD'
    name: str = ""
    nurse: str = ""
    draw_codes: str = "[]"        # JSON array string
    draw_code_names: str = "[]"   # JSON array string


class StickyNoteRequest(BaseModel):
    content: str
    color: str = "yellow"
    nurse: str = ""


class DoctorNoteRequest(BaseModel):
    title: str
    content: str


class LoginRequest(BaseModel):
    username: str
    password: str
    remember: bool = False


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    display_name: str
    role: str
    must_change_password: bool = False


class CreateUserRequest(BaseModel):
    username: str
    display_name: str
    role: str = "nurse"
    initial_password: str


class ResetPasswordRequest(BaseModel):
    new_password: str


class RenameUserRequest(BaseModel):
    new_username: str


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str


class BroadcastCreateRequest(BaseModel):
    name: str
    content: str
    audience_filter: str = "all"
    scheduled_at: str = ""  # empty = send immediately; "YYYY-MM-DD HH:MM:SS" = schedule


class AiAgentSettingsRequest(BaseModel):
    enabled: Optional[bool] = None
    provider: Optional[str] = None
    gemini_api_key: Optional[str] = None
    claude_api_key: Optional[str] = None
    model_name: Optional[str] = None
    system_prompt: Optional[str] = None
    schedule_json: Optional[dict] = None


class AiKbUpsertRequest(BaseModel):
    title: str
    content: str
    category: str = ""
    is_active: bool = True
    sort_order: int = 0
    id: Optional[int] = None  # set when editing existing article


class ReviewSettingsRequest(BaseModel):
    enabled: Optional[bool] = None
    google_maps_url: Optional[str] = None
    threshold: Optional[int] = None
    message_template: Optional[str] = None
    base_url: Optional[str] = None


class ReviewSendRequest(BaseModel):
    chart_numbers: list[str]  # send to these specific patients
