import { ChoiceList } from '@shopify/polaris';
import { useState, useCallback } from 'react';

function SingleChoice({selected, setSelected}) {
  

  const handleChange = useCallback((value) => {
    setSelected(value)
    console.log(value)
  }, []);

  return (
    <ChoiceList
      title="Select Option"
      choices={[
        { label: 'Link to product page', value: 'product' },
        { label: 'Link to checkout page', value: 'checkout' },
      ]}
      selected={selected}
      onChange={handleChange}
    />
  );
}

export default SingleChoice;
