"""refresh token family

【修正 2026-12】refreshtoken 加 family_id：同一次登入換出來的票是一組，重複使用偵測只撤銷那一組
（models.py 的 RefreshToken、routes/auth.py 的 refresh）

autogenerate 產生的是「直接加一個 NOT NULL 欄位」，表裡已經有資料時會失敗（舊的列沒有值）。
所以改成三步：先加可以是 NULL 的欄位 → 幫舊的列補值 → 再改成 NOT NULL，同時加上資料庫的預設值。

預設值是給部署換版那段時間的：Render、k8s 都是新版啟動時先跑這個遷移，確認新版活著才切流量，
切之前舊版還在服務。舊版寫 refresh token 時不帶 family_id，沒有預設值就違反 NOT NULL，登入、換票 500。
（測試：tests/test_auth.py 的 test_部署換版時舊版程式寫入refresh_token也不會失敗）

Revision ID: 0008
Revises: 0007
Create Date: 2026-12-07 07:22:19.489405

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel  # needed for SQLModel column types such as AutoString


# revision identifiers, used by Alembic.
revision: str = '0008'
down_revision: Union[str, Sequence[str], None] = '0007'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """升級：加 family_id，既有的票每個使用者補同一組

    舊的票分不出是哪次登入換來的，所以同一個使用者的舊票全部算同一組（用 user_id 算出固定的 uuid）。
    效果跟改版前一樣：舊票被重用時，這個人改版前發的票全部作廢；改版後新登入的票各自一組。
    不直接刪掉舊票，是為了部署時不要把所有人登出。
    """
    op.add_column('refreshtoken', sa.Column('family_id', sa.Uuid(), nullable=True))
    # md5 回傳 32 個十六進位字元，Postgres 可以直接轉成 uuid；同一個 user_id 一定算出同一個值
    op.execute("UPDATE refreshtoken SET family_id = md5('legacy-' || user_id::text)::uuid")
    # 預設值不在 add_column 就給：加欄位時帶預設值，舊的列會各拿到一個隨機值，不會照使用者分組
    op.alter_column(
        'refreshtoken', 'family_id', nullable=False, server_default=sa.text('gen_random_uuid()')
    )
    op.create_index(op.f('ix_refreshtoken_family_id'), 'refreshtoken', ['family_id'], unique=False)


def downgrade() -> None:
    """降級：拿掉欄位。舊版程式不看 family_id，重複使用偵測會回到「撤銷這個人的所有票」"""
    op.drop_index(op.f('ix_refreshtoken_family_id'), table_name='refreshtoken')
    op.drop_column('refreshtoken', 'family_id')
