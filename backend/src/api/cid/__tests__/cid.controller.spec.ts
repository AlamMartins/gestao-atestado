import { Test } from '@nestjs/testing';
import { CidController } from '../cid.controller';
import { OmsService } from '../../../webservice/oms/oms.service';

describe('CidController (unit)', () => {
  let ctrl: CidController;
  const omsMock = {
    searchCid: jest.fn(),
  };

  beforeEach(async () => {
    const mod = await Test.createTestingModule({
      controllers: [CidController],
      providers: [{ provide: OmsService, useValue: omsMock }],
    }).compile();

    ctrl = mod.get(CidController);
  });

  it('search("") → []', async () => {
    const res = await ctrl.search('');
    expect(res).toEqual([]);
  });

  it('search("asma") → usa OmsService', async () => {
    omsMock.searchCid.mockResolvedValue([{ code: 'CA23', title: 'Asma', id: 'icd://...' }]);
    const res = await ctrl.search('asma');
    expect(omsMock.searchCid).toHaveBeenCalledWith('asma');
    expect(res[0].code).toBe('CA23');
  });
});
